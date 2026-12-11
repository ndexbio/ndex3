# Builds the NDEx3 web app and packs it for deployment.
#
# public/config.json in this working copy shapes ./out. Edit it to match the
# target server before building. See the Deployment section of README.md.

.PHONY: build dist

# The expanded distro, in ./out.
build:
	npm ci
	npm run build

# ./out packed as <ndexBaseUrl>_webapp.tar.gz, named for the server it targets.
dist: build
	tar czf "$$(node -p "JSON.parse(require('fs').readFileSync('public/config.json', 'utf8')).ndexBaseUrl")_webapp.tar.gz" -C out .
