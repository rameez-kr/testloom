import json


def default_codegen_steps() -> str:
    steps = [
        {"name": "Parse Excel", "source": "template", "done": True},
        {"name": "Build intermediate representation", "source": "template", "done": True},
        {"name": "Resolve ambiguous steps", "source": "llm", "done": True},
        {"name": "Render Playwright TypeScript", "source": "template", "done": True},
        {"name": "Static validation (tsc / list)", "source": "template", "done": True},
    ]
    return json.dumps(steps)
