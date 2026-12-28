import { readFileSync, writeFileSync } from 'fs';

const targetVersion = process.env.npm_package_version;

const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));
const { minAppVersion } = manifest;
manifest.version = targetVersion;
for (const path of ['manifest.json', '../../manifest.json']) {
	writeFileSync(path, JSON.stringify(manifest, null, '\t'));
}

const versions = JSON.parse(readFileSync('versions.json', 'utf8'));
versions[targetVersion] = minAppVersion;
for (const path of ['versions.json', '../../versions.json']) {
	writeFileSync(path, JSON.stringify(versions, null, '\t'));
}