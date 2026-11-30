"""Export a validated lattice as an SCX LIF topology projection with an exact embedded checkpoint."""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile
import numpy as np
from sonapse_scx import Connectome, save, load, validate

def export(source, destination):
    cli = Path(__file__).resolve().parents[1] / "cli.js"
    subprocess.run(["node",str(cli),"validate",str(source)],check=True,capture_output=True)
    data=json.loads(subprocess.check_output(["node",str(cli),"inspect",str(source)],encoding="utf8"))
    lif=[c["id"] for c in data["cells"] if c["type"]=="lif"]
    if not lif: raise ValueError("Projection requires at least one LIF cell")
    net=Connectome(data["title"],description="LIF topology projection. Dynamics and other cells are in the embedded slat/1 checkpoint.")
    ids=net.add_neurons("scx.lif",len(lif))
    mapping=dict(zip(lif,map(int,ids)))
    edges=[e for e in data["edges"] if e["from"] in mapping and e["to"] in mapping]
    if edges:
        net.add_connections(np.array([mapping[e["from"]] for e in edges]),np.array([mapping[e["to"]] for e in edges]),weights=np.array([e["weight"] for e in edges]),delays=1.)
    net.metadata["lattice_checkpoint"]=json.dumps(data,separators=(",",":"))
    net.metadata["lattice_id_map"]=json.dumps(mapping)
    if not validate(net).ok: raise ValueError("SCX validator rejected projection")
    with tempfile.TemporaryDirectory(dir=destination.parent) as scratch:
        tmp=Path(scratch)/"projection.scx"
        save(net,tmp)
        other=load(tmp)
        if not validate(other).ok or other.n_neurons!=len(ids) or other.n_connections!=len(edges): raise ValueError("Round-trip topology mismatch")
        if json.loads(other.metadata["lattice_checkpoint"])!=data or json.loads(other.metadata["lattice_id_map"])!=mapping: raise ValueError("Round-trip state mismatch")
        if edges:
            for key,expected in [("source",[mapping[e["from"]] for e in edges]),("target",[mapping[e["to"]] for e in edges]),("weight",[e["weight"] for e in edges])]:
                if not np.allclose(other.synapses[key],expected): raise ValueError("Projection mismatch: "+key)
        if destination.exists(): raise FileExistsError(destination)
        tmp.rename(destination)
    return {"scx_lif_cells":len(lif),"scx_edges":len(edges),"embedded_only_cells":len(data["cells"])-len(lif),"embedded_only_edges":len(data["edges"])-len(edges)}

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source",type=Path)
    parser.add_argument("dest",type=Path)
    args=parser.parse_args()
    print(json.dumps(export(args.source,args.dest)))
