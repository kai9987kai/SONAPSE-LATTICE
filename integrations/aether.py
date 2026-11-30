"""Extract the output_decoder affine layer of a trusted Aether v1 checkpoint."""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile
import torch

def convert(checkpoint,destination=None):
    saved=torch.load(checkpoint,map_location="cpu",weights_only=True)
    if saved.get("schema")!="aether.checkpoint.v1": raise ValueError("Expected an Aether v1 checkpoint")
    params=saved["state_dict"]
    w=params["output_decoder.weight"].detach()
    b=params["output_decoder.bias"].detach()
    if w.ndim!=2 or b.shape!=(w.shape[0],) or w.shape[0]>80 or w.shape[1]>128: raise ValueError("Unsupported affine layer shape")
    generator=torch.Generator().manual_seed(17)
    cells=[{"id":"A1","type":"constant","label":"Decoder input","value":[0.]*w.shape[1]}]
    for i,(weights,bias) in enumerate(zip(w.tolist(),b.tolist()),1):
        cells.extend([{"id":f"B{i}","type":"graft","label":"Projection","formula":"=A1","weights":weights},
                      {"id":f"C{i}","type":"constant","label":"Bias","value":bias},
                      {"id":f"D{i}","type":"formula","label":"Action logit","formula":f"=B{i}+C{i}"}])
    doc={"format":"slat/1","title":"Aether output decoder","cells":cells}
    cli=Path(__file__).resolve().parents[1]/"cli.js"
    worst=0.
    with tempfile.TemporaryDirectory() as tmp:
        probe=Path(tmp)/"decoder.slat"
        for _ in range(8):
            x=torch.randn(w.shape[1],generator=generator)
            expected=torch.nn.functional.linear(x,w,b)
            cells[0]["value"]=x.tolist()
            probe.write_text(json.dumps(doc,allow_nan=False),encoding="utf8")
            actual=json.loads(subprocess.check_output(["node",str(cli),"run",str(probe),"--ticks","1"]))["outputs"]
            error=max(abs(actual[f"D{i+1}"]-y) for i,y in enumerate(expected.tolist()))
            worst=max(worst,error)
    if worst>1e-5:raise ValueError(f"Decoder parity failed: {worst}")
    cells[0]["value"]=[0.]*w.shape[1]
    if destination:
        with destination.open("x",encoding="utf8") as file: json.dump(doc,file,allow_nan=False)
    return {"schema":saved["schema"],"layer":"output_decoder","shape":list(w.shape),"probes":8,"max_absolute_error":worst}

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("checkpoint",type=Path);p.add_argument("--output",type=Path)
    args=p.parse_args();print(json.dumps(convert(args.checkpoint,args.output)))
