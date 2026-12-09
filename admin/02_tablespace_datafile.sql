-- =====================================================================
-- MUC 4.2  Quan ly TABLESPACE & DATAFILE   (chay boi sys as sysdba)
-- Dung tablespace thu NOEL_DEMO de khong dong den du lieu that.
-- =====================================================================
SET LINESIZE 220 PAGESIZE 100 ECHO ON
ALTER SESSION SET CONTAINER = FREEPDB1;
COL tablespace_name FORMAT A18
COL file_name FORMAT A72
COL name FORMAT A72

PROMPT ##### 1. THEM tablespace
-- Luu y: Oracle Free mac dinh tao BIGFILE; dung SMALLFILE de co the them nhieu datafile
CREATE SMALLFILE TABLESPACE NOEL_DEMO
  DATAFILE '/opt/oracle/oradata/FREE/FREEPDB1/noel_demo01.dbf' SIZE 10M
  AUTOEXTEND ON NEXT 5M MAXSIZE 100M;

PROMPT ##### 2. TRUY VAN thong tin tablespace / datafile
SELECT tablespace_name, status, contents, extent_management, segment_space_management
  FROM dba_tablespaces ORDER BY 1;
SELECT tablespace_name, file_name, ROUND(bytes/1048576) mb, autoextensible auto,
       ROUND(maxbytes/1048576) max_mb, status
  FROM dba_data_files ORDER BY tablespace_name;
SELECT tablespace_name, file_name, ROUND(bytes/1048576) mb FROM dba_temp_files;
-- dung luong da dung / con trong theo tablespace
SELECT d.tablespace_name, ROUND(d.total_mb) total_mb, ROUND(d.total_mb - NVL(f.free_mb,0)) used_mb, ROUND(NVL(f.free_mb,0)) free_mb
  FROM (SELECT tablespace_name, SUM(bytes)/1048576 total_mb FROM dba_data_files GROUP BY tablespace_name) d
  LEFT JOIN (SELECT tablespace_name, SUM(bytes)/1048576 free_mb FROM dba_free_space GROUP BY tablespace_name) f
         ON f.tablespace_name = d.tablespace_name ORDER BY 1;
-- bang nao nam o tablespace nao
SELECT owner, segment_name, segment_type, tablespace_name, ROUND(bytes/1024) kb
  FROM dba_segments WHERE owner = 'NOEL_SHOP' AND segment_type = 'TABLE' ORDER BY segment_name;
SELECT file#, name, status, enabled FROM v$datafile WHERE name LIKE '%noel%';

PROMPT ##### 3. SUA tablespace
-- 3a. Them datafile thu hai
ALTER TABLESPACE NOEL_DEMO ADD DATAFILE '/opt/oracle/oradata/FREE/FREEPDB1/noel_demo02.dbf' SIZE 5M;
-- 3b. Resize datafile
ALTER DATABASE DATAFILE '/opt/oracle/oradata/FREE/FREEPDB1/noel_demo02.dbf' RESIZE 8M;
-- 3c. BAT / TAT tu dong mo rong (autoextend)
ALTER DATABASE DATAFILE '/opt/oracle/oradata/FREE/FREEPDB1/noel_demo02.dbf' AUTOEXTEND ON NEXT 2M MAXSIZE 50M;
SELECT file_name, autoextensible, ROUND(bytes/1048576) mb, ROUND(maxbytes/1048576) max_mb FROM dba_data_files WHERE tablespace_name='NOEL_DEMO';
ALTER DATABASE DATAFILE '/opt/oracle/oradata/FREE/FREEPDB1/noel_demo02.dbf' AUTOEXTEND OFF;
SELECT file_name, autoextensible FROM dba_data_files WHERE tablespace_name='NOEL_DEMO';
-- 3d. Doi ten tablespace
ALTER TABLESPACE NOEL_DEMO RENAME TO NOEL_LAB;
-- 3e. Read only / read write / offline / online
ALTER TABLESPACE NOEL_LAB READ ONLY;
SELECT tablespace_name, status FROM dba_tablespaces WHERE tablespace_name='NOEL_LAB';
ALTER TABLESPACE NOEL_LAB READ WRITE;
ALTER TABLESPACE NOEL_LAB OFFLINE NORMAL;
ALTER TABLESPACE NOEL_LAB ONLINE;

PROMPT ##### 4. DI CHUYEN datafile
-- Oracle Free khong ho tro "MOVE DATAFILE online" (ORA-00439) nen dung cach offline:
-- offline tablespace -> chep file bang HDH -> RENAME DATAFILE -> online
ALTER TABLESPACE NOEL_LAB OFFLINE NORMAL;
HOST mv /opt/oracle/oradata/FREE/FREEPDB1/noel_demo02.dbf /opt/oracle/oradata/FREE/FREEPDB1/moved/noel_demo02.dbf
ALTER TABLESPACE NOEL_LAB RENAME DATAFILE '/opt/oracle/oradata/FREE/FREEPDB1/noel_demo02.dbf'
  TO '/opt/oracle/oradata/FREE/FREEPDB1/moved/noel_demo02.dbf';
ALTER TABLESPACE NOEL_LAB ONLINE;
SELECT file_name, status FROM dba_data_files WHERE tablespace_name='NOEL_LAB';

PROMPT ##### 5. XOA tablespace (kem file vat ly)
DROP TABLESPACE NOEL_LAB INCLUDING CONTENTS AND DATAFILES;
SELECT tablespace_name FROM dba_tablespaces WHERE tablespace_name LIKE 'NOEL%';
