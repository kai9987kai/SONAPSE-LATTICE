"""Read-only upstream inventory. Requires an authenticated GitHub CLI."""
import base64
import concurrent.futures
import json
import pathlib
import subprocess

targets = """SONAPSE-central SUPERMIX-central SONAPSE-CONNECTOME SONAPSE-ORIGIN SONAPSE-SCX SONAPSE-MORPHOGENESIS SONAPSE-RECURSION SONAPSE-ONEIRIS SONAPSE-FRACTAL SONAPSE-NEXUS NEUROWEAVE-LAB NEUROWEAVE-N1 NEUROWEAVE-ANALOG NEURO-VIRTUAL NEUROGRAFT SYNAPSE-X Two-Soma-Neuron-Lab CausalScope GenesisEngine Supermix-Poseidon Supermix-Tether supermix-archimedes Supermix-Aether SUPERMIX-ANTIPODE NEXUS-Local-Workspace""".split()

def api(route):
    result = subprocess.run(["gh","api",route], capture_output=True, encoding="utf8")
    if result.returncode: raise ValueError(result.stderr.strip())
    return json.loads(result.stdout)

def inspect(name):
    repo = "repos/kai9987kai/" + name
    record = {"repository": name}
    try:
        branches = api(repo + "/branches?per_page=100")
        record["branches"] = [b["name"] for b in branches]
        head = next(b for b in branches if b["name"] == "main")["commit"]["sha"]
        record["commit"] = head
        files = [v["path"] for v in api(repo+"/git/trees/"+head+"?recursive=1")["tree"] if v["type"]=="blob"]
        record["license_files"] = [p for p in files if "/" not in p and p.lower().startswith(("license","copying"))]
        def excerpt(path):
            obj = api(repo+"/contents/"+path+"?ref="+head)
            return base64.b64decode(obj["content"]).decode("utf8",errors="replace")
        record["license_heading"] = next((line.strip() for path in record["license_files"][:1] for line in excerpt(path).splitlines() if line.strip()),None)
        readme = next(p for p in files if p.lower()=="readme.md")
        doc = excerpt(readme)
        record["documentation"] = " ".join(doc.split())[:380]
        candidates = [p for p in files if p.endswith((".py",".ts",".js")) and not any(term in p.lower() for term in ["node_modules","vendor","test","__init__","dist/"])]
        candidates.sort(key=lambda p: (not any(x in p.lower() for x in ["schema","adapter","checkpoint","evidence","connectome","graft","router"]),len(p)))
        if candidates:
            path = candidates[0]
            source = excerpt(path)
            record.update(source=path, declarations=[line.strip()[:140] for line in source.splitlines() if line.startswith(("class ","def ","export ","function "))][:7])
    except Exception as e:
        record["inspection_error"] = str(e)
    return record

if __name__ == "__main__":
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        records=list(pool.map(inspect,targets))
    pathlib.Path("docs").mkdir(exist_ok=True)
    pathlib.Path("docs/upstreams.json").write_text(json.dumps(records,indent=2),encoding="utf8")
