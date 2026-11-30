import json
import statistics
from pathlib import Path

root=Path(__file__).resolve().parents[1]
smoke=sorted((root/"research").glob("smoke-*.json"))[-1]
mechanisms=sorted((root/"research").glob("mechanisms-*.json"))[-1]
rows=json.loads(smoke.read_text())["records"]+json.loads(mechanisms.read_text())
metrics={"untrained":"accuracy","sgd":"accuracy","random":"testMse","evolution":"testMse","plastic":"spikes","fixed":"spikes","linear":"testMse","pulse":"testMse","hybrid":"testMse","reactive":"reward","planning":"reward","development":"spikes"}
lines=["# Per-seed measurements","","Sample standard deviation uses four degrees of freedom. The fixed connectome in the development campaign begins with zero synapses. The fixed arm of the Hebbian experiment begins with three.","","| Campaign | Variant | Metric | Seeds 1–5 | Mean | Sample SD |","|---|---|---|---|---:|---:|"]
for file in (smoke,mechanisms):
    data=json.loads(file.read_text())
    if isinstance(data,dict):data=data["records"]
    for variant in dict.fromkeys(r["variant"] for r in data):
        group=[r for r in data if r["variant"]==variant and r["status"]=="completed"]
        key=metrics[variant]
        values=[r.get("metrics",r)[key] for r in group]
        lines.append("| "+" | ".join([file.name.split("-")[0],variant,key,", ".join(f"{v:.5g}" for v in values),f"{statistics.mean(values):.5g}",f"{statistics.stdev(values):.5g}"])+" |")
(root/"docs/SEED_RESULTS.md").write_text("\n".join(lines)+"\n",encoding="utf8")
