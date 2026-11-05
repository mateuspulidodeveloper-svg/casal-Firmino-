"""Confere o dist/CasalFirmino.swb: descriptografa cada arquivo e valida o conteúdo."""
import json, os, subprocess, sys, zipfile
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
K = b"sketchwaresecure".hex()
z = zipfile.ZipFile(os.path.join(RAIZ, "dist", "CasalFirmino.swb"))
def dec(n): return subprocess.run(["openssl", "enc", "-d", "-aes-128-cbc", "-K", K, "-iv", K], input=z.read(n), capture_output=True, check=True).stdout.decode("utf-8")
print(z.namelist())
proj = json.loads(dec("project")); print("projeto:", proj["my_app_name"], proj["my_sc_pkg_name"], proj["sc_ver_name"])
assert "webview1" in dec("data/view")
assert dec("data/file").startswith("@activity")
lg = dec("data/logic").split("\n")
assert lg[0] == "@MainActivity.java_onCreate_initializeLogic"
bloco = json.loads(lg[1])
java = open(os.path.join(RAIZ, "dist", "CasalFirmino_onCreate.java"), encoding="utf-8").read()
assert bloco["parameters"][0] == java and bloco["opCode"] == "addSourceDirectly"
json.loads(z.read("data/permission"))
print("OK: swb válido, bloco onCreate com", len(java), "caracteres")
