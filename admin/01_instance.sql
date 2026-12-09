-- =====================================================================
-- MUC 4.1  Quan ly INSTANCE: start / shutdown / read only / restricted
-- Chay boi: sys as sysdba  (docker exec -it oracle-db sqlplus / as sysdba)
--
-- !! DB dung chung (FREE) con co nguoi/ung dung khac (UTC_GRADE, HOANGPHAN...).
-- !! Phan A (xem trang thai) an toan. Phan B (PDB rieng NOELDEMO) khong anh huong ai.
-- !! Phan C (shutdown/startup CDB) se NGAT TAT CA nguoi dung -> de o dang comment,
-- !! chi bo comment khi da bao ca nhom va chay vao gio khong ai dung.
-- =====================================================================
SET LINESIZE 200 PAGESIZE 100 ECHO ON
COL instance_name FORMAT A12
COL name FORMAT A14
COL value FORMAT A40

PROMPT ##### A. XEM TRANG THAI INSTANCE / DATABASE
SELECT instance_name, status, database_status, logins, startup_time, version_full FROM v$instance;
SELECT name, open_mode, log_mode, cdb FROM v$database;
SELECT con_id, name, open_mode, restricted FROM v$pdbs;
SELECT name, value FROM v$parameter WHERE name IN ('sga_target','pga_aggregate_target','processes','db_block_size','max_pdbs');
SELECT component, ROUND(current_size/1048576) mb FROM v$memory_dynamic_components WHERE current_size > 0;

PROMPT ##### B. CAC CHE DO CUA PDB RIENG "NOELDEMO" (an toan cho nguoi khac)
-- B0. Tao PDB thu (copy tu seed, ton ~1GB dia). Thu muc dich phai ton tai.
-- HOST mkdir -p /opt/oracle/oradata/FREE/NOELDEMO
CREATE PLUGGABLE DATABASE NOELDEMO ADMIN USER pdbadm IDENTIFIED BY "PdbAdm#2026"
  FILE_NAME_CONVERT = ('/opt/oracle/oradata/FREE/pdbseed/', '/opt/oracle/oradata/FREE/NOELDEMO/');
-- B1. START: mo PDB doc/ghi
ALTER PLUGGABLE DATABASE NOELDEMO OPEN READ WRITE;
SELECT name, open_mode, restricted FROM v$pdbs WHERE name = 'NOELDEMO';
-- B2. SHUTDOWN: dong PDB (IMMEDIATE = huy giao dich dang do, ngat phien)
ALTER PLUGGABLE DATABASE NOELDEMO CLOSE IMMEDIATE;
SELECT name, open_mode FROM v$pdbs WHERE name = 'NOELDEMO';
-- B3. READ ONLY: chi doc, moi lenh INSERT/UPDATE bi tu choi (ORA-16000)
ALTER PLUGGABLE DATABASE NOELDEMO OPEN READ ONLY;
SELECT name, open_mode FROM v$pdbs WHERE name = 'NOELDEMO';
-- B4. RESTRICTED SESSION: chi user co quyen RESTRICTED SESSION (DBA) moi dang nhap duoc
ALTER PLUGGABLE DATABASE NOELDEMO CLOSE IMMEDIATE;
ALTER PLUGGABLE DATABASE NOELDEMO OPEN RESTRICTED;
SELECT name, open_mode, restricted FROM v$pdbs WHERE name = 'NOELDEMO';
-- (thu dang nhap bang user thuong se bi ORA-01035: ... only users with RESTRICTED SESSION privilege)
-- B5. Mo lai binh thuong, roi bat/tat restricted session ngay trong PDB dang mo
ALTER PLUGGABLE DATABASE NOELDEMO CLOSE IMMEDIATE;
ALTER PLUGGABLE DATABASE NOELDEMO OPEN READ WRITE;
ALTER SESSION SET CONTAINER = NOELDEMO;
ALTER SYSTEM ENABLE RESTRICTED SESSION;
SELECT logins FROM v$instance;
ALTER SYSTEM DISABLE RESTRICTED SESSION;
SELECT logins FROM v$instance;
ALTER SESSION SET CONTAINER = CDB$ROOT;
-- B6. Don dep
ALTER PLUGGABLE DATABASE NOELDEMO CLOSE IMMEDIATE;
DROP PLUGGABLE DATABASE NOELDEMO INCLUDING DATAFILES;

PROMPT ##### C. CAC CHE DO CUA CA INSTANCE (CDB)  -- DANG COMMENT, XEM GHI CHU DAU FILE
/*
-- Cac muc SHUTDOWN:
--   NORMAL        : cho moi phien tu thoat
--   TRANSACTIONAL : cho cac giao dich dang do xong
--   IMMEDIATE     : rollback giao dich, ngat phien, dong sach (dung thuong xuyen)
--   ABORT         : tat dot ngot nhu mat dien -> lan sau startup phai instance recovery
-- Cac buoc STARTUP:  NOMOUNT (doc spfile, tao instance)
--                 -> MOUNT   (doc control file)
--                 -> OPEN    (mo datafile, redo)

SHUTDOWN IMMEDIATE;
STARTUP NOMOUNT;                      -- chi co instance
SELECT status FROM v$instance;
ALTER DATABASE MOUNT;                 -- doc control file, dung de khoi phuc/doi ten datafile
SELECT status FROM v$instance;
ALTER DATABASE OPEN READ ONLY;        -- chi doc
SELECT open_mode FROM v$database;
SHUTDOWN IMMEDIATE;
STARTUP RESTRICT;                     -- chi DBA dang nhap duoc
SELECT logins FROM v$instance;        -- RESTRICTED
ALTER SYSTEM DISABLE RESTRICTED SESSION;
SELECT logins FROM v$instance;        -- ALLOWED
SHUTDOWN TRANSACTIONAL;
STARTUP;                              -- mo binh thuong READ WRITE
ALTER SYSTEM ENABLE RESTRICTED SESSION;   -- bat restricted khi dang chay
ALTER SYSTEM DISABLE RESTRICTED SESSION;
SHUTDOWN ABORT;
STARTUP;                              -- instance recovery tu dong
ALTER PLUGGABLE DATABASE ALL OPEN;    -- mo lai cac PDB (neu chua tu mo)
ALTER PLUGGABLE DATABASE ALL SAVE STATE;
*/
