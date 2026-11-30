"""Create local manifests using the installed upstream NEXUS schema."""
import argparse
import hashlib
import json
from pathlib import Path
from nexus_research.schemas import ExperimentManifest

def export(source):
    content = source.read_bytes()
    digest = hashlib.sha256(content).hexdigest()
    run = json.loads(content)
    manifests = []
    for row in run["records"]:
        variant = row["variant"]
        baseline = {"sgd":"untrained","evolution":"random","plastic":"fixed"}.get(variant)
        metrics = {k:v for k,v in row.get("metrics",{}).items() if isinstance(v,(int,float))}
        if "testMse" in row: metrics["test_mse"] = row["testMse"]
        manifest = ExperimentManifest(
            experiment_id=f"lattice-{digest[:16]}-{variant}-{row['seed']}",
            project_id="sonapse-lattice", programme="sonapse", repository_url="",
            protocol="lattice-smoke-v1", architecture_identity=variant,
            random_seed=row["seed"], baseline_identity=baseline, training_config=run["config"],
            training_steps=row.get("updates",0), dependency_versions={"node":run["runtime"]},
            status=row["status"], start_timestamp=row["started"], end_timestamp=row["ended"],
            raw_artifact_refs=[source.name], evaluation_metrics=metrics,
            failure_classifications=[row["error"]] if "error" in row else [],
            known_limitations=["Tiny synthetic CPU study. See experimental protocols."],
            evidence_quality="raw_experimental_artifact")
        manifests.append(ExperimentManifest.model_validate_json(manifest.model_dump_json()).model_dump(mode="json"))
    return manifests

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("campaign",type=Path)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    args.output.write_text(json.dumps(export(args.campaign),indent=2),encoding="utf8")
