"""Chromium UI workflow and parity with headless Node."""
import json
import math
import os
from pathlib import Path
import socket
import subprocess
import tempfile
import time
import urllib.request
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with socket.socket() as sock:
    sock.bind(("127.0.0.1",0))
    port=sock.getsockname()[1]
url=f"http://127.0.0.1:{port}"
server=subprocess.Popen(["node","server.js"],cwd=root,env={**os.environ,"LATTICE_PORT":str(port)},stdout=subprocess.DEVNULL)
try:
    for _ in range(50):
        try:
            urllib.request.urlopen(url).close()
            break
        except OSError: time.sleep(.1)
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
        browser=pw.chromium.launch()
        page=browser.new_page(viewport={"width":1440,"height":1000})
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url)
        page.wait_for_selector("#tick:text-is('32')")
        research=root/"research";research.mkdir(exist_ok=True)
        page.screenshot(path=research/"workbench.png",full_page=True)
        def click(id): page.locator("#"+id).click()
        def export():
            with page.expect_download() as info: click("exp")
            dest=Path(tmp)/"export.slat";info.value.save_as(dest)
            return json.loads(dest.read_text(encoding="utf8"))
        reference=json.loads(subprocess.check_output(["node","cli.js","run","examples/living-connectome.slat","--ticks","32"],cwd=root))
        def equivalent(a,b):
            if isinstance(a,dict):
                return a.keys()==b.keys() and all(equivalent(a[k],b[k]) for k in a)
            if isinstance(a,list):
                return len(a)==len(b) and all(equivalent(x,y) for x,y in zip(a,b))
            if isinstance(a,float): return math.isclose(a,b,rel_tol=1e-12,abs_tol=1e-12)
            return a==b
        assert equivalent(export(),reference)
        click("new");click("add");page.locator("#expr").fill("2");click("apply")
        page.locator("#kind").select_option("neuron");click("add");page.locator("#expr").fill("=A1*2");click("apply")
        page.get_by_role("button",name="A1 A1",exact=True).click()
        page.locator("#target").fill("A2");click("connect");click("step")
        assert export()["edges"][0]["from"]=="A1"
        click("save");page.locator("#expr").fill("3");click("apply");click("step");click("compare")
        assert "Control 2   Branch 3" in page.locator("#log").inner_text()
        click("restore");assert export()["outputs"]["A1"]==2
        page.locator("#imp").set_input_files(str(Path(tmp)/"export.slat"));assert export()["tick"]==1
        page.locator("#demo").select_option("Neural XOR");click("train")
        assert "100%" in page.locator("#msg").inner_text()
        assert page.locator("#plotTitle").inner_text()=="Training loss"
        page.screenshot(path=research/"training.png",full_page=True)
        page.set_viewport_size({"width":390,"height":844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors,errors
        print("Passed browser editing, wiring, stepping, training, checkpoint intervention, export/import, Node parity and mobile width. Chromium",browser.version)
        browser.close()
finally:
    server.terminate();server.wait(timeout=10)
