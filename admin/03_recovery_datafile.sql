-- =====================================================================
-- MUC 4.2 (tiep)  KHOI PHUC DATAFILE BI MAT   (chay boi sys as sysdba)
-- DB dang NOARCHIVELOG nen khong ap dung duoc redo: cach an toan la
-- sao luu datafile luc tablespace OFFLINE NORMAL, mat file thi chep lai.
-- (Neu bat ARCHIVELOG co the dung RMAN: RESTORE DATAFILE / RECOVER DATAFILE.)
-- =====================================================================
SET LINESIZE 200 PAGESIZE 100 ECHO ON
ALTER SESSION SET CONTAINER = FREEPDB1;
COL file_name FORMAT A60

PROMPT ##### 1. Tao tablespace thu + bang co du lieu
CREATE SMALLFILE TABLESPACE NOEL_REC DATAFILE '/opt/oracle/oradata/FREE/FREEPDB1/noel_rec01.dbf' SIZE 5M;
ALTER USER NOEL_SHOP QUOTA 5M ON NOEL_REC;
CREATE TABLE noel_shop.t_recovery_demo (id NUMBER, note VARCHAR2(50)) TABLESPACE NOEL_REC;
INSERT INTO noel_shop.t_recovery_demo SELECT LEVEL, 'dong ' || LEVEL FROM dual CONNECT BY LEVEL <= 5;
COMMIT;
SELECT COUNT(*) so_dong FROM noel_shop.t_recovery_demo;

PROMPT ##### 2. SAO LUU: offline normal roi chep datafile
ALTER TABLESPACE NOEL_REC OFFLINE NORMAL;
HOST cp /opt/oracle/oradata/FREE/FREEPDB1/noel_rec01.dbf /opt/oracle/oradata/FREE/FREEPDB1/moved/noel_rec01.bak

PROMPT ##### 3. MO PHONG MAT FILE (xoa datafile)
HOST rm /opt/oracle/oradata/FREE/FREEPDB1/noel_rec01.dbf
PROMPT -> thu dua tablespace online: se bao loi ORA-01157 / ORA-01110
ALTER TABLESPACE NOEL_REC ONLINE;

PROMPT ##### 4. KHOI PHUC: chep ban sao luu tro lai va online
HOST cp /opt/oracle/oradata/FREE/FREEPDB1/moved/noel_rec01.bak /opt/oracle/oradata/FREE/FREEPDB1/noel_rec01.dbf
ALTER TABLESPACE NOEL_REC ONLINE;
SELECT tablespace_name, status FROM dba_tablespaces WHERE tablespace_name = 'NOEL_REC';
SELECT COUNT(*) so_dong_sau_khoi_phuc FROM noel_shop.t_recovery_demo;

PROMPT ##### 5. Don dep
DROP TABLESPACE NOEL_REC INCLUDING CONTENTS AND DATAFILES CASCADE CONSTRAINTS;
HOST rm -f /opt/oracle/oradata/FREE/FREEPDB1/moved/noel_rec01.bak
