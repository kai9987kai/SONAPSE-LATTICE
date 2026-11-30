"""Optional native integration verification with installed research packages."""
import json
import tempfile
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/"integrations"))
from scx import export as project
from nexus import export as manifests
from nexus_research.schemas import ExperimentManifest
from sonapse_scx import load
with tempfile.TemporaryDirectory() as tmp:
    fixture=json.loads((root/"examples/living-connectome.slat").read_text())
    fixture["edges"].append({"from":"C1","to":"C2","weight":-.75,"rate":.01})
    source=Path(tmp)/"fixture.slat";source.write_text(json.dumps(fixture))
    dest=Path(tmp)/"projection.scx"
    result=project(source,dest)
    assert result["scx_edges"]==1 and result["scx_lif_cells"]==2
    recovered=json.loads(load(dest).metadata["lattice_checkpoint"])
    assert recovered==fixture
    rows=manifests(sorted((root/"research").glob("smoke-*.json"))[-1])
    assert len(rows)==30 and len({r["experiment_id"] for r in rows})==30
    for r in rows: ExperimentManifest.model_validate(r)
print("Passed SCX signed edge + exact embedded checkpoint; 30 NEXUS manifests validated.")
