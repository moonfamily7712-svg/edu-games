"""Validate starter structure, not Claude execution or any game's quality."""
from pathlib import Path
import json,re
root=Path(__file__).resolve().parent.parent
expected={"game-director","learning-designer","game-designer","content-writer","art-audio-director","game-developer","qa-tester","accessibility-reviewer","safety-privacy-reviewer","learning-analyst"}
paths=list((root/".claude/agents").glob("*.md"))
assert {p.stem for p in paths}==expected,"Expected exactly 10 named agents"
for p in paths:
 text=p.read_text(); parts=text.split("---",2)
 assert len(parts)==3 and parts[0]=="",p
 assert re.search(r"^name: "+re.escape(p.stem)+r"$",parts[1],re.M),p
 assert re.search(r"^description: .+",parts[1],re.M),p
 assert "studio/POLICY.md" in parts[2] and "## Own outputs" in parts[2],p
for p in ["AGENTS.md","CLAUDE.md","README.md","studio/POLICY.md","studio/TEAM.md"]:
 assert (root/p).is_file(),p
for p in ["brief.md","status.md","learning-spec.md","design.md","copy.md","art-spec.md","playtest-plan.md","fixes.md","assets/LICENSES.md"]:
 assert (root/"studio/templates"/p).is_file(),p
c=json.loads((root/"studio/templates/content.json").read_text())
assert c["schemaVersion"]==1 and c["templateOnly"] is True
assert len({x["id"] for x in c["items"]})==len(c["items"])
for x in c["items"]:
 assert {"id","goalId","step","prompt","answer","distractors","hint","workedExplanation","feedback","source"}<=x.keys()
 assert x["answer"] not in [d["value"] for d in x["distractors"]]
for p in (root/"studio/templates/reviews").glob("*.md"):
 assert p.read_text().splitlines()[0] in {"FAIL","REVISE"},p
assert len(list((root/"studio/templates/reviews").glob("*.md")))==5
print("PASS: 10 agent definitions, shared rules, templates and placeholder review gates. Claude runtime not tested.")

router=(root/"AGENTS.md").read_text()
for name in expected:
 assert ".claude/agents/"+name+".md" in router,name
assert "AGENTS.md" in (root/"CLAUDE.md").read_text()
print("PASS: ChatGPT/Codex and Claude routing share all 10 role definitions.")
