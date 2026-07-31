# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.5.2] - 2026-07-31

### Added
- Added macOS Universal (`arm64` + `x86_64`) Tauri client packaging for macOS 11+.
- Added GitHub Actions workflow for adhoc artifacts and signed/notarized Draft Releases.
- Added `scripts/package-macos.sh` with `ditto`, `lipo`, `Info.plist`, `hdiutil`, and SHA-256 checks.
- Added macOS installation and Gatekeeper guidance.

### Changed
- Unified application versions at `2.5.2`.
- Removed the direct Windows-only Rollup native dependency so `npm ci` selects the native optional package for the current platform.
- Marked `scripts/start-macos.command` as deprecated; the DMG is now the macOS distribution path.

## [2.5.1] - 2026-06-15

### Changed
- Refreshed the weekly report UI toward the reference HTML visual style while preserving existing React features.
- Reworked preview heading, marker, progress chip, and nested section layouts for more stable export alignment.
- Switched PNG export to `html-to-image` with WeChat-friendly adaptive scaling.
- Switched PDF export to browser print output with a complete single-page long document layout.
- Moved the design guidance into `docs/design-guide.md` for cleaner project documentation.

### Fixed
- Fixed exported PNG/PDF mismatches where heading markers, dots, icons, and text did not align with the preview.
- Fixed long PNG export continuity so the exported image is complete rather than viewport-cropped.
- Improved dark-mode surface contrast after the style migration.

## [2.5.0] - 2026-03-20

### Changed
- **Default Template**: Changed default template to "自然清新" (Natural Fresh)
- **Default Data Optimization**: Department name defaults to empty, time range defaults to today's date
- **Border Style**: Unified border styles across all hierarchy levels with darker colors
- **Banner Layout**: Reduced height, increased font size, more balanced spacing
- **Import Logic**: Time range only extracted from first 5 lines of document

### Fixed
- PDF export file size optimization
- History archive now supports JSON import

## [2.4.0] - 2026-03-17

### Changed
- **PNG Export**: Now exports as complete long image, no longer paginated
- **PDF Export**: Uses adaptive page height for single-page complete display

## [2.3.0] - 2026-03-17

### Fixed
- PDF export pagination issues (incomplete and discontinuous pagination)
- Preview style optimization (removed title vertical bar and date background box)

## [2.2.0] - 2026-03-16

### Added
- Multi-color template support for custom colors
- Custom colors now have priority over template auto-coloring

### Changed
- Template switching automatically resets to default colors

### Fixed
- PNG export text vertical centering issue
- Color picker event bubbling issue

## [2.1.0] - 2026-03-12

### Added
- Enhanced document import with intelligent parsing
- Colon separator support for title/content separation
- Automatic progress recognition from title
- Metadata extraction (title, time range, department)
- Unsaved changes reminder before page close

### Changed
- Preview layout optimization
- PDF export compression

## [2.0.0] - 2026-03-11

### Changed
- Refined serial number toggle functionality
- Adjusted progress bar default rules
- Preview area color scheme optimization
- Navigation bar now defaults to expanded state

### Removed
- Copy function removed

## [1.0.0] - 2026-03-10

### Added
- Initial release
- Document import feature (Word .docx support)
- Main editor with 4-level hierarchy structure
- Template center with 12 templates
- History archive feature
- PNG/PDF export functionality
- Dark/Light mode toggle
- Draft auto-save to localStorage
- Progress bar with drag control
- Serial number display toggle
- Color customization for sections
