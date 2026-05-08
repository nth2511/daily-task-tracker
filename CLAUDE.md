# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an **AIDLC (AI-Driven Development Lifecycle) workspace** that defines a complete product development pipeline orchestrated by AI agents. Instead of traditional code compilation, the project uses a structured workflow with specialized agents (skills) that collaborate to manage product planning, design, implementation, testing, release, and monitoring.

## Quick Reference

Most common operations:

```
# Start a new feature or fix
/plan EPIC-KEY "Feature Title"           # Define requirements
/design EPIC-KEY                         # Create tech design
/test-plan EPIC-KEY                      # Plan test cases
/implement EPIC-KEY                      # Write code on feature branch
/review EPIC-KEY                         # Validate against PRD + design
/execute-test EPIC-KEY                   # Run tests
/release EPIC-KEY                        # Cut a version
/monitor EPIC-KEY                        # Watch production

# Run the full pipeline at once
/sdlc-full EPIC-KEY                      # Execute all phases sequentially

# Edit a skill to change agent behavior
# Open: .aidlc/skills/<skill-name>.md
# Modify: Persona, Role & Mindset, Phase Behavior sections
# Takes effect on next /slash command invocation
```

## Architecture & Phases

The pipeline is defined in `.aidlc/workspace.yaml` and follows this sequence:

1. **Plan** (`/plan`) — Product Owner crafts the PRD with user stories and acceptance criteria (artifacts: `PRD.md`, `EPIC-KEY.md`)
2. **Design** (`/design`) — Tech Lead creates the architecture and API design (artifact: `TECH-DESIGN.md`)
3. **Test Plan** (`/test-plan`) — QA engineer designs test cases for all acceptance criteria (artifact: `TEST-PLAN.md`)
4. **Implement** (`/implement`) — Developer builds the feature following the tech design (artifact: feature branch + PR)
5. **Review** (`/review`) — Tech Lead validates the implementation against PRD + design (artifact: `APPROVAL.md`)
6. **Execute Test** (`/execute-test`) — QA runs the test plan on merged code (artifact: `TEST-SCRIPT.md`)
7. **Release** (`/release`) — Release engineer cuts a version and tags the repo (artifact: version tag + changelog)
8. **Monitor** (`/monitor`) — Observability engineer watches production for regressions (artifact: `HEALTH-REPORT.md`)
9. **Doc Sync** (`/doc-sync`) — Reverse-sync architecture docs to match what was actually built (artifact: `DOC-REVERSE-SYNC.md`)

## Workspace Structure

```
.aidlc/
├── workspace.yaml          # Pipeline definition: agents, skills, slash commands, pipelines
├── skills/
│   ├── plan.md            # Product Owner persona & instructions
│   ├── design.md          # Tech Lead persona & instructions
│   ├── test-plan.md       # QA Engineer persona & instructions
│   ├── implement.md       # Developer persona & instructions
│   ├── review.md          # Tech Lead (reviewer) persona & instructions
│   ├── execute-test.md    # QA Engineer (executor) persona & instructions
│   ├── release.md         # Release Engineer persona & instructions
│   ├── monitor.md         # Observability Engineer persona & instructions
│   └── doc-sync.md        # Technical Writer persona & instructions
└── .claudeignore          # Files to ignore in agent context

docs/sdlc/                 # Artifact directories (created as epics are planned)
├── templates/             # Starter templates for PRD, design, test plan
└── epics/
    └── <EPIC_KEY>/        # One folder per epic, accumulates work products
        ├── PRD.md         # Product requirements (created by /plan)
        ├── TECH-DESIGN.md # Technical design (created by /design)
        ├── TEST-PLAN.md   # Test cases (created by /test-plan)
        ├── APPROVAL.md    # Review verdict (created by /review)
        ├── TEST-SCRIPT.md # Test results (created by /execute-test)
        ├── HEALTH-REPORT.md # Production metrics (created by /monitor)
        └── DOC-REVERSE-SYNC.md # Doc updates (created by /doc-sync)

CLAUDE.md                  # This file
```

## Skill Files & Agent Personas

Each skill file in `.aidlc/skills/` defines the persona and behavior of an agent:

- **plan.md** — Product Owner: defines scope, user stories, acceptance criteria, and business value
- **design.md** — Tech Lead: designs architecture, APIs, dependency injection, and file impact
- **test-plan.md** — QA Engineer: creates test cases, device matrix, and coverage plan
- **implement.md** — Developer: writes production code following the tech design and test plan
- **review.md** — Tech Lead: validates implementation against PRD and tech design
- **execute-test.md** — QA Engineer: runs test cases and documents results
- **release.md** — Release Engineer: manages versioning, tags, and changelog
- **monitor.md** — Observability Engineer: tracks production health and KPIs
- **doc-sync.md** — Technical Writer: reverse-syncs docs to match what was built

Each skill file contains:
- **Persona** metadata (name, description)
- **Role & Mindset** — the agent's perspective and priorities
- **Core Expertise** — domain knowledge the agent applies
- **Responsibilities** — what the agent does in each phase
- **Context** — what documents to read before acting
- **Quality Gates** — what the agent validates
- **Communication Style** — how the agent presents output
- **Phase Behavior** — specific instructions for the task at hand

## Key Workflows

### Creating a New Epic

```bash
# 1. Create the epic folder and scaffold templates
make epic KEY=ABC-123

# 2. Trigger the Plan agent to write the PRD
/plan ABC-123 "Feature Title"

# 3. Designer creates the tech design
/design ABC-123

# 4. QA creates the test plan
/test-plan ABC-123

# 5. Developer implements on a feature branch
/implement ABC-123

# 6. Tech Lead reviews the implementation
/review ABC-123

# 7. QA executes tests
/execute-test ABC-123

# 8. Release engineer cuts a version
/release ABC-123

# 9. Monitor production for regressions
/monitor ABC-123

# 10. Sync documentation
/doc-sync ABC-123
```

Or run the entire pipeline at once:

```bash
/sdlc-full ABC-123
```

### Updating a Skill

Skills are persona and instructions for agents, not code. To update a skill:

1. Open `.aidlc/skills/<skill-name>.md`
2. Modify the **Persona** section to change the agent's name/description
3. Update **Role & Mindset**, **Core Expertise**, **Responsibilities**, or **Phase Behavior** sections
4. The changes take effect the next time the corresponding `/slash` command is invoked
5. Don't break the frontmatter or section headers—agents parse these

**Example**: To make the Developer stricter about test coverage, edit `implement.md` → **Phase Behavior** section → add "Ensure >90% code coverage" to the quality gate.

### Extending the Pipeline

To add a new phase or skill:

1. Create a new `.aidlc/skills/<phase>.md` file with Persona and Phase Behavior sections (copy an existing skill as a template)
2. Add the skill definition to `.aidlc/workspace.yaml` under `skills:` with `id` and `path`
3. Add the agent definition to `.aidlc/workspace.yaml` under `agents:` (specify id, name, skill, model, description, inputs, outputs, artifact)
4. Optionally add a slash command to `.aidlc/workspace.yaml` under `slash_commands:`
5. Optionally add the phase to a pipeline under `pipelines:`
6. Reload Claude Code to pick up the new skill

## Epic Management

### When to Create a New Epic

- **Feature request**: new functionality, new product area
- **Bug fix**: significant defect that affects user experience
- **Refactor**: large-scale code reorganization or tech debt
- **Performance**: measurable speed/resource improvement
- **Security**: vulnerability fix or compliance requirement

### When to Update an Existing Epic

- Acceptance criteria change mid-implementation
- PRD needs clarification after /plan runs
- Tech design reveals a flaw in the original plan
- Test results show missing coverage
- Production issue requires post-release fix

**Tip**: If you're updating an epic mid-pipeline, re-run `/review` and `/execute-test` to validate the changes.

### Handling Blocked Epics

If an epic is stuck (e.g., design is incomplete, tests are failing):

1. Identify which phase is blocking (review the artifact from the prior phase)
2. Re-run the blocking agent: `/design ABC-123` (re-runs design), `/review ABC-123` (re-runs review), etc.
3. The agent will read prior artifacts and attempt to fix the issue
4. Provide context in your request (e.g., "PRD is unclear on authentication flow")

## Development Notes

### Model Selection & Cost

Skills are assigned models based on complexity and decision-making:

- **claude-opus-4-7**: Plan, Design, Review — high-judgment, strategic decisions, highest cost
- **claude-sonnet-4-6**: Test Plan, Implement, Execute Test, Release, Monitor, Doc Sync — tactical execution, lower cost

**To optimize for cost**: Update `.aidlc/workspace.yaml` and change `model:` fields. Trade-off: lower-cost models may produce less nuanced designs or miss edge cases.

**To optimize for quality**: Use Opus for all phases. Trade-off: significantly higher cost per epic.

### Artifact Tracking

Each epic accumulates artifacts through the pipeline:

```
Plan writes     →  PRD.md
Design reads    ←  PRD.md, writes TECH-DESIGN.md
Implement reads ←  TECH-DESIGN.md, TEST-PLAN.md
Review reads    ←  TECH-DESIGN.md, PRD.md, implements from git
Test reads      ←  TEST-PLAN.md, merged code
Release reads   ←  git log since last tag
Monitor reads   ←  production metrics
Doc-Sync reads  ←  PRD.md, TECH-DESIGN.md, git commits
```

This creates a chain of custody where each agent validates its predecessor's work before building on it.

### Quality Gates

Each skill defines **Quality Gates** — non-negotiable checks the agent enforces before handing off:

- **Plan**: User stories have measurable acceptance criteria; scope is bounded
- **Design**: API contract is clear; file impact is documented; dependencies are justified
- **Test Plan**: All acceptance criteria have test cases; device/OS matrix is complete
- **Implement**: Code follows the tech design; unit tests pass; PR is open
- **Review**: Implementation matches PRD; architecture aligns with design; no scope creep
- **Execute Test**: All test cases pass; UAT sign-off obtained; known issues are documented
- **Release**: Changelog is complete; version number follows semver; tag is created
- **Monitor**: Health metrics are green; no regressions detected; rollback procedure is clear

If a quality gate fails, the agent will flag it and ask for revisions before proceeding.

## Common Patterns & Troubleshooting

### Problem: PRD is unclear or incomplete
**Solution**: Have `/plan` agent refine the PRD by asking clarifying questions. Once refined, update `docs/sdlc/epics/<KEY>/PRD.md` and re-run `/design` so the designer has the updated requirements.

### Problem: Tech design doesn't match the PRD
**Solution**: Have `/design` agent reread the PRD and realign the design. If the PRD itself is flawed, loop back to `/plan` to refine. Keep iterating until both are coherent.

### Problem: Implementation doesn't match the tech design
**Solution**: Re-run `/implement EPIC-KEY` with context like "Design specifies X, but implementation does Y. Please align." The agent will read both and fix the code.

### Problem: Tests are failing after implementation
**Solution**: Run `/execute-test EPIC-KEY`. If tests fail, provide the failure details. The `/implement` agent can then debug and update the code, and `/review` can re-validate.

### Problem: Production issue discovered after release
**Solution**: Have `/monitor` agent triage the issue. Create a new epic for the hotfix and run the pipeline on the fix. Don't modify the released epic.

### Problem: Artifact is missing or corrupted
**Solution**: Check the epic folder (`docs/sdlc/epics/<KEY>/`). If an artifact is missing, re-run the corresponding phase (e.g., `/implement EPIC-KEY` to regenerate the feature branch). If an artifact is corrupted, manually fix it or delete it and re-run.

### Problem: Agent is making decisions inconsistent with prior phases
**Solution**: Agents read artifacts from prior phases but don't re-execute them. If an earlier artifact is wrong, fix it directly (e.g., edit `PRD.md`) and then re-run the downstream phase (e.g., `/design EPIC-KEY`) so the agent picks up the corrected input.

## References

- **Workspace config**: `.aidlc/workspace.yaml` — defines agents, skills, pipelines, slash commands
- **Skill files**: `.aidlc/skills/*.md` — persona, role, and phase behavior for each agent
- **Templates**: `docs/sdlc/templates/` — starting points for PRD, design, test plan
- **Epics**: `docs/sdlc/epics/` — one folder per epic, accumulates artifacts through the pipeline
