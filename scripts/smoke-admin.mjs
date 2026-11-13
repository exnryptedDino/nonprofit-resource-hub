import "dotenv/config";

const base = process.env.SMOKE_BASE_URL ?? "http://localhost:3000";
const email = process.env.SEED_ADMIN_EMAIL;
const password = process.env.SEED_ADMIN_PASSWORD;

if (!email || !password) {
  console.error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env.");
  process.exit(1);
}

let failures = 0;

function check(condition, label, detail = "") {
  if (condition) {
    console.log(`  PASS  ${label}${detail ? ` — ${detail}` : ""}`);
  } else {
    failures += 1;
    console.log(`  FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

async function main() {
  console.log(`Smoke testing ${base}`);

  const signedOut = await fetch(`${base}/admin`, { redirect: "manual" });
  const location = signedOut.headers.get("location") ?? "";
  check(
    [302, 303, 307, 308].includes(signedOut.status) &&
      location.includes("/sign-in"),
    "signed-out /admin redirects to sign-in",
    `${signedOut.status} ${location}`,
  );

  const signedOutFavorites = await fetch(`${base}/library/downloads/favorites`, {
    redirect: "manual",
  });
  check(
    [302, 303, 307, 308].includes(signedOutFavorites.status) &&
      (signedOutFavorites.headers.get("location") ?? "").includes("/sign-in"),
    "signed-out favorites redirect to sign-in",
    `${signedOutFavorites.status}`,
  );

  const login = await fetch(`${base}/api/auth/sign-in/email`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: base,
    },
    body: JSON.stringify({ email, password }),
    redirect: "manual",
  });
  const cookies =
    typeof login.headers.getSetCookie === "function"
      ? login.headers.getSetCookie()
      : [login.headers.get("set-cookie")].filter(Boolean);
  const cookie = cookies.map((entry) => entry.split(";")[0]).join("; ");

  check(login.status === 200, "administrator sign-in", `HTTP ${login.status}`);
  check(Boolean(cookie), "session cookie issued", `${cookies.length} cookie(s)`);

  if (!cookie) {
    console.log(`\n${failures} check(s) failed.`);
    process.exit(1);
  }

  const pages = [
    ["/admin", "Dashboard"],
    ["/admin/articles", "Articles"],
    ["/admin/guides", "Guides"],
    ["/admin/tutorials", "Tutorials"],
    ["/admin/resource-pages", "Resource pages"],
    ["/admin/state-resources", "State resources"],
    ["/admin/announcements", "Announcements"],
    ["/admin/glossary", "Glossary"],
    ["/admin/templates", "Templates"],
    ["/admin/downloads", "Downloads"],
    ["/admin/courses", "Courses"],
    ["/admin/categories", "Categories"],
    ["/admin/tags", "Tags"],
    ["/admin/media", "Media library"],
    ["/admin/users", "Administrative users"],
    ["/admin/activity", "Activity log"],
    ["/admin/grants", "Grant directory"],
    ["/admin/grants/new", "Add a grant opportunity"],
    ["/admin/content/new?type=ARTICLE", "New article"],
    ["/funding", "Find funding, verify the source, and keep the work moving"],
    ["/funding/education", "Learn the funding process before the deadline"],
    ["/compliance", "Know what to check, who it applies to"],
    ["/compliance/federal", "The federal questions that shape nonprofit compliance"],
    ["/state-resources", "Official state starting points, without invented rules"],
    ["/state-resources/pennsylvania", "Pennsylvania nonprofit resources"],
    ["/state-resources/california", "California nonprofit resources"],
    ["/directory", "Find organizations doing the work"],
    ["/community", "A moderated place to ask, share, and learn"],
    ["/community/guidelines", "Community guidelines"],
    ["/admin/community", "Moderation and reports"],
    ["/dashboard/compliance", "Compliance calendar"],
    ["/library", "Nonprofit knowledge center"],
    ["/library/downloads", "Practical documents you can edit and use"],
    ["/library/downloads?category=startup-documents", "Nonprofit Startup Checklist"],
    ["/library/downloads/nonprofit-startup-checklist", "Nonprofit Startup Checklist"],
    ["/library/downloads/favorites", "Saved documents"],
  ];

  for (const [path, expected] of pages) {
    const response = await fetch(`${base}${path}`, {
      headers: { cookie },
      redirect: "manual",
    });
    const html = await response.text();
    check(
      response.status === 200 && html.includes(expected),
      `${path}`,
      `HTTP ${response.status}`,
    );
  }

  const signedInSignIn = await fetch(`${base}/sign-in`, {
    headers: { cookie },
    redirect: "manual",
  });
  check(
    [302, 303, 307, 308].includes(signedInSignIn.status) &&
      (signedInSignIn.headers.get("location") ?? "").includes("/admin"),
    "signed-in /sign-in redirects to admin",
    `${signedInSignIn.status}`,
  );

  const foreignOrigin = await fetch(`${base}/api/auth/sign-in/email`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://attacker.example",
    },
    body: JSON.stringify({ email, password: "wrong-password-value" }),
    redirect: "manual",
  });
  check(
    foreignOrigin.status === 403,
    "foreign-origin sign-in is rejected",
    `HTTP ${foreignOrigin.status}`,
  );

  const unknown = await fetch(`${base}/library/definitely-not-published`, {
    headers: { cookie },
  });
  check(unknown.status === 404, "unpublished library URL returns 404", `HTTP ${unknown.status}`);

  const libraryHtml = await (
    await fetch(`${base}/library/downloads`, { headers: { cookie } })
  ).text();
  const downloadPath = libraryHtml.match(/href="(\/api\/downloads\/[a-z0-9]+)"/)?.[1];
  check(Boolean(downloadPath), "library exposes a real download URL", downloadPath ?? "none");

  if (downloadPath) {
    const download = await fetch(`${base}${downloadPath}`, { headers: { cookie } });
    const bytes = Buffer.from(await download.arrayBuffer());
    const disposition = download.headers.get("content-disposition") ?? "";
    check(
      download.status === 200 &&
        disposition.startsWith("attachment;") &&
        bytes.subarray(0, 4).toString("hex") === "504b0304",
      "template download returns a real DOCX attachment",
      `HTTP ${download.status}, ${bytes.length} bytes`,
    );
  }

  const pdfHtml = await (
    await fetch(`${base}/library/downloads/sample-nonprofit-bylaws`, { headers: { cookie } })
  ).text();
  const pdfDownloadPath = pdfHtml.match(/href="(\/api\/downloads\/[a-z0-9]+)"/)?.[1];
  check(Boolean(pdfDownloadPath), "PDF detail page exposes a download URL", pdfDownloadPath ?? "none");
  if (pdfDownloadPath) {
    const preview = await fetch(`${base}${pdfDownloadPath}/preview`, { headers: { cookie } });
    const bytes = Buffer.from(await preview.arrayBuffer());
    check(
      preview.status === 200 &&
        (preview.headers.get("content-type") ?? "").includes("application/pdf") &&
        (preview.headers.get("content-disposition") ?? "").startsWith("inline;") &&
        bytes.subarray(0, 5).toString("ascii") === "%PDF-",
      "PDF preview is served inline without a fake file",
      `HTTP ${preview.status}, ${bytes.length} bytes`,
    );
  }

  console.log(
    failures === 0
      ? "\nAll HTTP smoke checks passed."
      : `\n${failures} HTTP smoke check(s) failed.`,
  );
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
