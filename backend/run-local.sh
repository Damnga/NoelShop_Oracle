#!/bin/bash
# Chay ung dung: doc bien moi truong tu ../.env roi mvn spring-boot:run
cd "$(dirname "$0")"
set -a; source ../.env; set +a
mvn spring-boot:run
