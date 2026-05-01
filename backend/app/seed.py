from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import (
    CodegenJob,
    CodegenJobStatus,
    ImportJob,
    ImportJobStatus,
    Organization,
    OrgRole,
    Project,
    RunStatus,
    ScriptFile,
    ScriptSource,
    TestRun,
    User,
    UserOrganization,
)
from app.util.time import utcnow
from app.security import hash_password
from app.services.codegen_defaults import default_codegen_steps


def run_seed(db: Session) -> None:
    if db.scalar(select(Project).where(Project.id == "proj_demo")):
        return

    org = Organization(id="org_demo_seed", name="Demo Org", slug="demo-org")
    db.add(org)
    db.flush()

    user = User(
        email="you@company.com",
        name="you",
        password_hash=hash_password("demo-password"),
    )
    db.add(user)
    db.flush()

    db.add(
        UserOrganization(
            user_id=user.id,
            organization_id=org.id,
            role=OrgRole.owner,
        )
    )

    p1 = Project(
        id="proj_demo",
        organization_id=org.id,
        name="Checkout smoke",
        description="Retail PWA — cart, checkout, receipt",
        target_url="https://staging.example.com",
        default_runner="hosted-azure",
    )
    p2 = Project(
        id="proj_acme",
        organization_id=org.id,
        name="Acme CRM",
        description="Lead pipeline and admin settings",
        target_url="https://crm.acme.test",
        default_runner="hosted-azure",
    )
    db.add_all([p1, p2])
    db.flush()

    checkout = """import { test, expect } from "@playwright/test";

test.describe("Checkout", () => {
  test("guest can add item and see cart", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Add to cart" }).first().click();
    await expect(page.getByText("Cart (1)")).toBeVisible();
  });
});
"""
    auth_setup = """import { test as setup } from "@playwright/test";

setup("authenticate", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(process.env.E2E_USER_EMAIL!);
  await page.getByLabel("Password").fill(process.env.E2E_USER_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
});
"""
    db.add_all(
        [
            ScriptFile(
                project_id="proj_demo",
                path="tests/checkout.spec.ts",
                content=checkout,
                source=ScriptSource.template,
            ),
            ScriptFile(
                project_id="proj_demo",
                path="tests/auth.setup.ts",
                content=auth_setup,
                source=ScriptSource.llm,
            ),
        ]
    )

    db.add(
        ImportJob(
            project_id="proj_demo",
            filename="cases.xlsx",
            sheet_name="Tests",
            status=ImportJobStatus.completed,
            row_count=12,
        )
    )
    now = utcnow()
    db.add(
        CodegenJob(
            project_id="proj_demo",
            status=CodegenJobStatus.completed,
            steps_json=default_codegen_steps(),
            finished_at=now,
        )
    )

    db.add_all(
        [
            TestRun(
                id="run_101",
                project_id="proj_demo",
                status=RunStatus.passed,
                runner_type="hosted-azure",
                label="Nightly",
                started_at=now,
                finished_at=now,
                passed=4,
                failed=0,
                duration_ms=252_000,
            ),
            TestRun(
                id="run_100",
                project_id="proj_demo",
                status=RunStatus.failed,
                runner_type="self-hosted",
                label="PR",
                started_at=now,
                finished_at=now,
                passed=2,
                failed=2,
                duration_ms=121_000,
            ),
        ]
    )

    db.commit()
