## [2.0.2](https://github.com/CoCreateJS/log/compare/v2.0.1...v2.0.2) (2026-12-10)


### Bug Fixes

* update CoCreate dependency ranges ([db0d045](https://github.com/CoCreateJS/log/commit/db0d045019056a98d071c79e382496db25dbabb7))

## [2.0.1](https://github.com/CoCreateJS/log/compare/v2.0.0...v2.0.1) (2026-12-10)


### Bug Fixes

* update dependencies and release automation ([0e1174c](https://github.com/CoCreateJS/log/commit/0e1174cf0b3043bcfc552055f4badbaaf3069966))

# [2.0.0](https://github.com/CoCreateJS/log/compare/v1.0.0...v2.0.0) (2026-12-04)


* feat!: use camelCase identity fields ([f8f290f](https://github.com/CoCreateJS/log/commit/f8f290f3dde8ff9d38184999262f60957fec1593))


### Bug Fixes

* resolve server log path consistently ([ccb5677](https://github.com/CoCreateJS/log/commit/ccb56778a281edc6daf196200d1cb49147d4954f))
* standardize execute database payloads ([6cc68a0](https://github.com/CoCreateJS/log/commit/6cc68a05fadb9a6ddcc99a29d1bcaeedad57dfc0))


### BREAKING CHANGES

* Replace organization_id and user_id contracts with organizationId and userId.

# 1.0.0 (2026-11-16)


### Features

* **log:** initial release ([54adb43](https://github.com/CoCreateJS/log/commit/54adb43c0248df8378939ccf2a71df633a1267ca))

# Changelog

## Unreleased

- Add the `@cocreate/log` package with separate server and client entry points.
- Preserve Cluster's server logger as the package server implementation.
- Add an opt-in browser logger with module-path filtering and configurable batch delivery.
- Document package architecture, entry points, and client options.
