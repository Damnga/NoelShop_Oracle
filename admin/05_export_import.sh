#!/bin/bash
# =====================================================================
# MUC 4.4  EXPORT / IMPORT 1 SCHEMA bang Data Pump (chay TRONG container oracle)
#   docker exec -e NOEL_PW='<mat khau NOEL_SHOP>' oracle-db bash /tmp/05_export_import.sh
# Dung dang nhap he dieu hanh ("/ as sysdba") de tao user DBA tam NOEL_DBA,
# nen khong can biet mat khau sys. User tam bi xoa o cuoi.
# =====================================================================
set -u
PDB=//localhost:1521/FREEPDB1
DIR=DATA_PUMP_DIR
SYS="NOEL_DBA/\"Dba#2026\"@${PDB}"
# Mat khau NOEL_SHOP lay tu bien moi truong:  docker exec -e NOEL_PW='...' oracle-db bash /tmp/05_export_import.sh
APP='NOEL_SHOP/"'"${NOEL_PW}"'"'"@${PDB}"

echo "##### 0. Tao user DBA tam + cap quyen thu muc dump cho NOEL_SHOP"
sqlplus -s / as sysdba <<SQL
ALTER SESSION SET CONTAINER = FREEPDB1;
CREATE USER NOEL_DBA IDENTIFIED BY "Dba#2026" DEFAULT TABLESPACE NOEL_DATA QUOTA 0 ON NOEL_DATA;
GRANT CREATE SESSION, DBA, DATAPUMP_EXP_FULL_DATABASE, DATAPUMP_IMP_FULL_DATABASE TO NOEL_DBA;
SQL
sqlplus -s "$SYS" <<SQL
SET LINESIZE 200
COL directory_path FORMAT A70
GRANT READ, WRITE ON DIRECTORY $DIR TO NOEL_SHOP;
SELECT directory_name, directory_path FROM dba_directories WHERE directory_name = '$DIR';
SQL

echo "##### 1. EXPORT schema NOEL_SHOP"
expdp "$APP" schemas=NOEL_SHOP directory=$DIR dumpfile=noel_shop.dmp logfile=noel_shop_exp.log reuse_dumpfiles=yes exclude=statistics exclude=procact_schema
DPDIR=$(sqlplus -s "$SYS" <<SQL | tr -d ' \r'
SET HEADING OFF FEEDBACK OFF PAGESIZE 0
SELECT directory_path FROM dba_directories WHERE directory_name = '$DIR';
SQL
)
ls -l "$DPDIR"/noel_shop.dmp

echo "##### 2. Tao schema dich NOEL_SHOP_COPY roi IMPORT (remap_schema), tablespace NOEL_DATA"
sqlplus -s "$SYS" <<SQL
CREATE USER NOEL_SHOP_COPY IDENTIFIED BY "Copy#2026" DEFAULT TABLESPACE NOEL_DATA QUOTA UNLIMITED ON NOEL_DATA;
SQL
impdp "$SYS" directory=$DIR dumpfile=noel_shop.dmp logfile=noel_shop_imp.log \
      schemas=NOEL_SHOP exclude=statistics remap_schema=NOEL_SHOP:NOEL_SHOP_COPY remap_tablespace=NOEL_DATA:NOEL_DATA

echo "##### 3. KIEM TRA schema da import"
sqlplus -s "$SYS" <<SQL
SET LINESIZE 200
SELECT owner, table_name, num_rows FROM dba_tables WHERE owner IN ('NOEL_SHOP','NOEL_SHOP_COPY') ORDER BY table_name, owner;
SELECT 'NOEL_SHOP' s, COUNT(*) n FROM noel_shop.products UNION ALL SELECT 'NOEL_SHOP_COPY', COUNT(*) FROM noel_shop_copy.products;
SELECT 'NOEL_SHOP' s, COUNT(*) n FROM noel_shop.orders   UNION ALL SELECT 'NOEL_SHOP_COPY', COUNT(*) FROM noel_shop_copy.orders;
SQL

echo "##### 4. Don dep schema copy va file dump"
sqlplus -s "$SYS" <<SQL
DROP USER NOEL_SHOP_COPY CASCADE;
SELECT username FROM dba_users WHERE username LIKE 'NOEL_SHOP%';
SQL
sqlplus -s / as sysdba <<SQL
ALTER SESSION SET CONTAINER = FREEPDB1;
DROP USER NOEL_DBA CASCADE;
SQL
rm -f "$DPDIR"/noel_shop.dmp "$DPDIR"/noel_shop_exp.log "$DPDIR"/noel_shop_imp.log
