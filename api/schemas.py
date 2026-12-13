"""
Pydantic models for request bodies and response payloads.

Two reasons we declare these explicitly instead of returning whatever
Supabase hands back:

  1. **Validation** — incoming requests (e.g. POST /messages) are
     auto-validated; malformed bodies get a 422 with a helpful message
     before our handler runs.
  2. **Contract** — the response shape becomes part of the OpenAPI
     spec FastAPI generates at /docs. The Next.js side reads these
     same shapes via lib/api.ts, so the JSON keys here are *also* the
     keys the frontend expects. Renaming a field is a coordinated change.

Naming convention: snake_case in transit (matches the DB columns),
which the frontend can either accept directly or alias as needed.
"""

from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field


# =============================================================
# CATEGORIES (filter chips for the portfolio grid)
# =============================================================
class Category(BaseModel):
    """
    A project category, now stored in the `categories` table so it can be
    edited from the Supabase dashboard. `icon` is a react-icons NAME (e.g.
    "FaDatabase") that the frontend resolves via lib/icons.ts.
    """

    id: str
    label: str
    color: str
    icon: str


# =============================================================
# WORKS (portfolio projects)
# =============================================================
class Work(BaseModel):
    """
    A project as it appears in the portfolio GRID. Deliberately lean — this
    shape is returned N times by GET /works, so every field added here is
    paid for on every card. The long-form content lives in ProjectDetail
    below, fetched one project at a time.
    """

    title: str
    description: str
    # Was a Literal of five fixed strings. It's now a free `str` because the
    # valid set lives in the `categories` table — the DB foreign key (not
    # this schema) is what enforces that the value is a real category.
    category: str
    tech: list[str]
    year: int
    image: Optional[str] = None
    href: Optional[str] = None
    github: Optional[str] = None
    featured: bool = False
    # URL segment for /projects/[slug]. Present in the LIST payload because
    # each card needs it to build its link — but note that `body_md` and the
    # gallery deliberately are NOT here.
    slug: str


class ProjectImage(BaseModel):
    """One gallery image on a project detail page."""

    # A path under /public ("/images/projects/foo/bar.png") or a full URL.
    image_path: str
    alt: str
    caption: Optional[str] = None


class ProjectFeature(BaseModel):
    """One tile in the "what it does" strip of an app-layout project page."""

    # A react-icons NAME, resolved on the frontend by lib/icons.ts — the same
    # string-not-component rule as every other icon in the database.
    icon: str
    title: str
    body: str


class ProjectDetail(Work):
    """
    The full project, returned by GET /works/{slug} — one project per request.

    Inherits every field of `Work` and adds the heavy content. Subclassing
    rather than redeclaring means the grid and the detail page can never
    disagree about what a `title` or `category` is: change Work, both move.
    """

    # Long-form markdown write-up. None when not written yet — the page
    # renders an empty state rather than 404ing, so a project can go live
    # with just a summary.
    body_md: Optional[str] = None
    role: Optional[str] = None
    timeframe: Optional[str] = None
    outcome: Optional[str] = None
    # Ordered by sort_order. Defaults to [] so a project with no gallery
    # validates fine.
    images: list[ProjectImage] = []

    # ── App layout (supabase/2026-12-13_new_projects_app_layout.sql) ──────
    # "repo" = the GitHub-style page every project had so far; "app" = a
    # landing-page hero (device render, pitch, feature tiles) for things
    # people USE rather than read the code of.
    #
    # Why every new field has a default: this model is the contract for rows
    # written before those columns existed AND for a backend deployed before
    # the SQL has run. A default turns "column missing" into "repo layout,
    # no features" instead of a 500. Literal (not str) makes a typo in the
    # dashboard fail loudly here rather than silently render the wrong page.
    layout: Literal["repo", "app"] = "repo"
    # Transparent device render for the app hero. `image` stays the card
    # cover (a flat 4:3 picture); the hero wants the object with no
    # background so it floats over the page's aurora.
    hero_image: Optional[str] = None
    # Optional, NOT `list = []`: the jsonb column is NULL on most rows, and
    # Pydantic rejects an explicit None for a non-optional list. A default
    # only applies when the key is ABSENT, not when it's present-but-null.
    features: Optional[list[ProjectFeature]] = None


# =============================================================
# MESSAGES (contact form)
# =============================================================
class MessageIn(BaseModel):
    """Body of POST /messages — validated before the handler runs."""

    # `min_length=1` rejects empty strings; `max_length` keeps DB clean.
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    # Message body is optional; we allow None or a string up to ~10k chars.
    message: Optional[str] = Field(default=None, max_length=10_000)


class MessageOut(BaseModel):
    """Minimal response so we don't echo back the data we just stored."""

    ok: bool = True


# =============================================================
# CONTENT (everything that used to be hardcoded in components/)
# =============================================================
class RotatingRole(BaseModel):
    label: str


class Stat(BaseModel):
    icon: str
    label: str
    value_number: Optional[int] = None
    value_text: Optional[str] = None
    suffix: Optional[str] = None


class Skill(BaseModel):
    title: str
    detail: str


class TimelineItem(BaseModel):
    kind: Literal["experience", "education"]
    period: str
    title: str
    org: str
    detail: str


class Service(BaseModel):
    icon: str
    title: str
    tagline: str
    description: str
    color: str
    tech: list[str]


class ContactInfo(BaseModel):
    email: str
    phone: Optional[str] = None
    cv_url: Optional[str] = None


class SocialLink(BaseModel):
    platform: str
    url: str
    icon: str


class OrbitTool(BaseModel):
    name: str
    icon: Optional[str] = None


class OrbitService(BaseModel):
    slug: str
    name: str
    short_name: str
    tagline: str
    color: str
    icon: str
    tools: list[OrbitTool]


class CandidPhoto(BaseModel):
    """Row from `candid_photos` — feeds the carousel in the About section."""

    image_path: str
    alt: str
    # CSS object-position for the square crop, e.g. "30% center". Optional;
    # the frontend defaults to "center" when missing.
    position: Optional[str] = None


class Place(BaseModel):
    """Row from `places` — feeds the bento grid in the Travel section."""

    image_path: str
    place: str
    caption: str
    # Tailwind grid placement string, e.g. "md:col-span-2 md:row-span-2".
    # Nullable — when missing the tile takes the default 1x1 size.
    span: Optional[str] = None


class ContentBundle(BaseModel):
    """
    Single response that bundles ALL static content.

    Why bundle instead of one-endpoint-per-table?
      - The Next.js page server-renders these on every request — fewer
        round-trips = faster page render.
      - It's still cheap on Supabase (8 tables, all small).
      - The frontend can cache the whole bundle with a single revalidate
        rule.
    """

    rotating_roles: list[RotatingRole]
    # Editable project categories — drive the portfolio filter chips. Default
    # to [] so the bundle still validates on a DB that predates the categories
    # table (the frontend falls back to its built-in list in that case).
    categories: list[Category] = []
    stats: list[Stat]
    skills: list[Skill]
    experience: list[TimelineItem]
    education: list[TimelineItem]
    services: list[Service]
    contact_info: Optional[ContactInfo]
    social_links: list[SocialLink]
    orbit_services: list[OrbitService]
    # Default to empty lists so the bundle still validates while the gallery
    # tables are empty / not yet seeded — the frontend has fallback content.
    candid_photos: list[CandidPhoto] = []
    places: list[Place] = []
