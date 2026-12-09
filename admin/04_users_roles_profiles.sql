-- =====================================================================
-- MUC 4.3  Quan tri NGUOI DUNG, PHAN QUYEN, CHUC DANH (profile/role)
-- Chay boi sys as sysdba trong FREEPDB1
-- =====================================================================
SET LINESIZE 200 PAGESIZE 100 ECHO ON
ALTER SESSION SET CONTAINER = FREEPDB1;
COL username FORMAT A16
COL profile FORMAT A14
COL grantee FORMAT A16
COL granted_role FORMAT A16
COL privilege FORMAT A22
COL table_name FORMAT A18
COL owner FORMAT A12
COL resource_name FORMAT A24
COL limit FORMAT A14

PROMPT ##### 1. PROFILE (chuc danh/gioi han tai nguyen + chinh sach mat khau)
CREATE PROFILE NOEL_STAFF_PROFILE LIMIT
  SESSIONS_PER_USER 3
  IDLE_TIME 30
  CONNECT_TIME 480
  FAILED_LOGIN_ATTEMPTS 3
  PASSWORD_LIFE_TIME 90
  PASSWORD_LOCK_TIME 1/24
  PASSWORD_REUSE_MAX 5;
CREATE PROFILE NOEL_VIEWER_PROFILE LIMIT
  SESSIONS_PER_USER 1
  IDLE_TIME 10
  FAILED_LOGIN_ATTEMPTS 5
  PASSWORD_LIFE_TIME 30;
SELECT profile, resource_name, limit FROM dba_profiles
 WHERE profile IN ('NOEL_STAFF_PROFILE','NOEL_VIEWER_PROFILE')
   AND resource_name IN ('SESSIONS_PER_USER','IDLE_TIME','FAILED_LOGIN_ATTEMPTS','PASSWORD_LIFE_TIME')
 ORDER BY profile, resource_name;

PROMPT ##### 2. ROLE (chuc danh nghiep vu) + gan quyen doi tuong
CREATE ROLE NOEL_VIEWER_ROLE;
CREATE ROLE NOEL_STAFF_ROLE;
CREATE ROLE NOEL_MANAGER_ROLE;
GRANT CREATE SESSION TO NOEL_VIEWER_ROLE;
GRANT SELECT ON noel_shop.products   TO NOEL_VIEWER_ROLE;
GRANT SELECT ON noel_shop.categories TO NOEL_VIEWER_ROLE;
-- role long role
GRANT NOEL_VIEWER_ROLE TO NOEL_STAFF_ROLE;
GRANT SELECT, UPDATE ON noel_shop.orders      TO NOEL_STAFF_ROLE;
GRANT SELECT         ON noel_shop.order_items TO NOEL_STAFF_ROLE;
-- quyen muc COT
GRANT UPDATE (stock) ON noel_shop.products TO NOEL_STAFF_ROLE;
GRANT NOEL_STAFF_ROLE TO NOEL_MANAGER_ROLE;
GRANT INSERT, UPDATE, DELETE ON noel_shop.products TO NOEL_MANAGER_ROLE;
GRANT SELECT ON noel_shop.v_order_summary TO NOEL_MANAGER_ROLE;

PROMPT ##### 3. USER (dung tablespace NOEL_DATA, gan profile + role)
CREATE USER NOEL_VIEWER IDENTIFIED BY "Viewer#2026"
  DEFAULT TABLESPACE NOEL_DATA TEMPORARY TABLESPACE NOEL_TEMP PROFILE NOEL_VIEWER_PROFILE;
CREATE USER NOEL_STAFF1 IDENTIFIED BY "Staff#2026"
  DEFAULT TABLESPACE NOEL_DATA TEMPORARY TABLESPACE NOEL_TEMP PROFILE NOEL_STAFF_PROFILE;
CREATE USER NOEL_MANAGER IDENTIFIED BY "Manager#2026"
  DEFAULT TABLESPACE NOEL_DATA TEMPORARY TABLESPACE NOEL_TEMP PROFILE NOEL_STAFF_PROFILE;
GRANT NOEL_VIEWER_ROLE  TO NOEL_VIEWER;
GRANT NOEL_STAFF_ROLE   TO NOEL_STAFF1;
GRANT NOEL_MANAGER_ROLE TO NOEL_MANAGER;
ALTER USER NOEL_STAFF1 QUOTA 10M ON NOEL_DATA;

PROMPT ##### 4. TRUY VAN user / role / quyen
SELECT username, account_status, profile, default_tablespace FROM dba_users WHERE username LIKE 'NOEL%' ORDER BY 1;
SELECT grantee, granted_role FROM dba_role_privs WHERE grantee LIKE 'NOEL%' ORDER BY 1, 2;
SELECT grantee, owner, table_name, privilege FROM dba_tab_privs WHERE grantee LIKE 'NOEL%' ORDER BY 1, 3, 4;
SELECT grantee, owner, table_name, column_name, privilege FROM dba_col_privs WHERE grantee LIKE 'NOEL%';
SELECT grantee, privilege FROM dba_sys_privs WHERE grantee LIKE 'NOEL%' ORDER BY 1, 2;

PROMPT ##### 5. KIEM CHUNG phan quyen
PROMPT -- NOEL_VIEWER chi doc duoc san pham, khong xem duoc don hang, khong sua duoc
CONNECT NOEL_VIEWER/"Viewer#2026"@//localhost:1521/FREEPDB1
SELECT COUNT(*) FROM noel_shop.products;
SELECT COUNT(*) FROM noel_shop.orders;
UPDATE noel_shop.products SET price = 1 WHERE id = 1;
PROMPT -- NOEL_STAFF1 xem/sua don, chi sua cot stock cua san pham
CONNECT NOEL_STAFF1/"Staff#2026"@//localhost:1521/FREEPDB1
SELECT COUNT(*) FROM noel_shop.orders;
UPDATE noel_shop.products SET stock = stock WHERE id = 1;
UPDATE noel_shop.products SET price = price WHERE id = 1;
DELETE FROM noel_shop.products WHERE id = 1;
ROLLBACK;
PROMPT -- NOEL_MANAGER duoc them/sua san pham
CONNECT NOEL_MANAGER/"Manager#2026"@//localhost:1521/FREEPDB1
UPDATE noel_shop.products SET price = price WHERE id = 1;
ROLLBACK;

PROMPT ##### 6. THU HOI quyen, KHOA / MO KHOA, DOI MAT KHAU, HET HAN
CONNECT / AS SYSDBA
ALTER SESSION SET CONTAINER = FREEPDB1;
-- thu hoi quyen doi tuong (quyen cot chi thu hoi duoc bang cach thu hoi ca bang)
REVOKE UPDATE ON noel_shop.products FROM NOEL_STAFF_ROLE;
REVOKE SELECT ON noel_shop.order_items FROM NOEL_STAFF_ROLE;
REVOKE NOEL_VIEWER_ROLE FROM NOEL_STAFF_ROLE;
ALTER USER NOEL_VIEWER ACCOUNT LOCK;
SELECT username, account_status FROM dba_users WHERE username = 'NOEL_VIEWER';
ALTER USER NOEL_VIEWER ACCOUNT UNLOCK;
ALTER USER NOEL_VIEWER IDENTIFIED BY "Viewer#2027";
ALTER USER NOEL_VIEWER PASSWORD EXPIRE;
SELECT username, account_status FROM dba_users WHERE username = 'NOEL_VIEWER';
-- doi chuc danh (profile)
ALTER USER NOEL_STAFF1 PROFILE NOEL_VIEWER_PROFILE;
SELECT username, profile FROM dba_users WHERE username = 'NOEL_STAFF1';
-- Theo doi phien dang ket noi + ep ngat (KILL) neu can
SELECT username, COUNT(*) sessions FROM v$session WHERE username LIKE 'NOEL%' GROUP BY username;

PROMPT ##### 7. XOA user / role / profile (don dep)
DROP USER NOEL_VIEWER CASCADE;
DROP USER NOEL_STAFF1 CASCADE;
DROP USER NOEL_MANAGER CASCADE;
DROP ROLE NOEL_MANAGER_ROLE;
DROP ROLE NOEL_STAFF_ROLE;
DROP ROLE NOEL_VIEWER_ROLE;
DROP PROFILE NOEL_STAFF_PROFILE;
DROP PROFILE NOEL_VIEWER_PROFILE;
SELECT username FROM dba_users WHERE username LIKE 'NOEL%';
