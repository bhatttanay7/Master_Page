CREATE TABLE IF NOT EXISTS users_master (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  is_active SMALLINT NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS navigation_menu_master (
  id SERIAL PRIMARY KEY,
  label VARCHAR(100) NOT NULL,
  icon VARCHAR(60) NOT NULL,
  location VARCHAR(20) NOT NULL DEFAULT 'sidebar'
    CHECK (location IN ('sidebar', 'topbar', 'footer')),
  route VARCHAR(80) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active SMALLINT NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS theme_master (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  primary_color CHAR(7) NOT NULL,
  accent_color CHAR(7) NOT NULL,
  surface_color CHAR(7) NOT NULL,
  text_color CHAR(7) NOT NULL,
  is_active SMALLINT NOT NULL DEFAULT 0 CHECK (is_active IN (0, 1)),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS page_content_master (
  id SERIAL PRIMARY KEY,
  page_key VARCHAR(20) NOT NULL
    CHECK (page_key IN ('users', 'menus', 'themes', 'content')),
  title VARCHAR(120) NOT NULL,
  eyebrow VARCHAR(120) NOT NULL,
  description VARCHAR(255) NOT NULL,
  is_active SMALLINT NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (page_key)
);

INSERT INTO navigation_menu_master (label, icon, location, route, sort_order, is_active)
SELECT seed.label, seed.icon, seed.location, seed.route, seed.sort_order, seed.is_active
FROM (VALUES
  ('Users', 'Users', 'sidebar', 'users', 1, 1),
  ('Menu master', 'PanelsTopLeft', 'sidebar', 'menus', 2, 1),
  ('Theme master', 'Palette', 'sidebar', 'themes', 3, 1),
  ('Content master', 'FileText', 'sidebar', 'content', 4, 1),
  ('Menu master', 'PanelsTopLeft', 'topbar', 'menus', 1, 1),
  ('Theme master', 'Palette', 'topbar', 'themes', 2, 1),
  ('Users', 'Users', 'footer', 'users', 1, 1)
) AS seed(label, icon, location, route, sort_order, is_active)
WHERE NOT EXISTS (
  SELECT 1 FROM navigation_menu_master existing
  WHERE existing.location = seed.location AND existing.route = seed.route
);

INSERT INTO page_content_master (page_key, title, eyebrow, description)
SELECT seed.page_key, seed.title, seed.eyebrow, seed.description
FROM (VALUES
  ('users', 'Users', 'RESTAURANT ADMINISTRATION', 'Keep account access tidy and up to date.'),
  ('menus', 'Navigation menus', 'WORKSPACE CONFIGURATION', 'Control the links that shape your workspace.'),
  ('themes', 'Color themes', 'WORKSPACE CONFIGURATION', 'Choose the colors used across your workspace.'),
  ('content', 'Page content', 'WORKSPACE CONFIGURATION', 'Manage the headings and descriptions shown across pages.')
) AS seed(page_key, title, eyebrow, description)
WHERE NOT EXISTS (
  SELECT 1 FROM page_content_master existing WHERE existing.page_key = seed.page_key
);

INSERT INTO theme_master (name, primary_color, accent_color, surface_color, text_color, is_active)
SELECT seed.name, seed.primary_color, seed.accent_color, seed.surface_color, seed.text_color, seed.is_active
FROM (VALUES
  ('Citrus & ink', '#167D72', '#D98E32', '#F3F6F2', '#243331', 1),
  ('Garden table', '#4D7658', '#BE704D', '#F6F4ED', '#303B31', 0)
) AS seed(name, primary_color, accent_color, surface_color, text_color, is_active)
WHERE NOT EXISTS (
  SELECT 1 FROM theme_master existing WHERE existing.name = seed.name
);
