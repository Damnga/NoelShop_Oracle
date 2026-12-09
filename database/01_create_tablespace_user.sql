-- =====================================================================
-- 01. Tao TABLESPACE moi + USER moi cho de tai Noel Shop
-- Chay boi: sys as sysdba:   @01_create_tablespace_user.sql <mat_khau_NOEL_SHOP>
-- (mat khau truyen qua tham so &1, KHONG ghi vao file de repo public khong lo)
-- Yeu cau de: du lieu de tai nam trong 1 USER MOI va 1 TABLESPACE MOI.
-- =====================================================================
ALTER SESSION SET CONTAINER = FREEPDB1;

-- Tablespace du lieu rieng cua de tai (co autoextend, gioi han toi da 500MB)
CREATE TABLESPACE NOEL_DATA
  DATAFILE '/opt/oracle/oradata/FREE/FREEPDB1/noel_data01.dbf'
  SIZE 50M AUTOEXTEND ON NEXT 10M MAXSIZE 500M
  EXTENT MANAGEMENT LOCAL SEGMENT SPACE MANAGEMENT AUTO;

-- Tablespace tam rieng
CREATE TEMPORARY TABLESPACE NOEL_TEMP
  TEMPFILE '/opt/oracle/oradata/FREE/FREEPDB1/noel_temp01.dbf'
  SIZE 20M AUTOEXTEND ON NEXT 5M MAXSIZE 200M;

-- User moi: chu so huu toan bo bang cua de tai
CREATE USER NOEL_SHOP IDENTIFIED BY "&1"
  DEFAULT TABLESPACE NOEL_DATA
  TEMPORARY TABLESPACE NOEL_TEMP
  QUOTA UNLIMITED ON NOEL_DATA;

GRANT CREATE SESSION, CREATE TABLE, CREATE SEQUENCE, CREATE VIEW,
      CREATE PROCEDURE, CREATE TRIGGER, CREATE SYNONYM TO NOEL_SHOP;

-- Kiem tra
SELECT username, default_tablespace, temporary_tablespace FROM dba_users WHERE username = 'NOEL_SHOP';
SELECT tablespace_name, status, contents FROM dba_tablespaces WHERE tablespace_name LIKE 'NOEL%';
