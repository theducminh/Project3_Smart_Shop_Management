-- =====================
-- BẢNG NGƯỜI DÙNG & PHÂN QUYỀN
-- =====================
CREATE TABLE users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text UNIQUE NOT NULL,
    password_hash text NOT NULL,
    full_name text,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE roles (
    id serial PRIMARY KEY,
    name text UNIQUE NOT NULL
);

CREATE TABLE permissions (
    id serial PRIMARY KEY,
    name text UNIQUE NOT NULL
);

CREATE TABLE user_role (
    user_id uuid REFERENCES users(id) ON DELETE CASCADE,
    role_id int REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY(user_id, role_id)
);

CREATE TABLE role_permission (
    role_id int REFERENCES roles(id) ON DELETE CASCADE,
    permission_id int REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY(role_id, permission_id)
);

-- =====================
-- BẢNG KHÁCH HÀNG
-- =====================
CREATE TABLE customers (
    customer_id text PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL,
    phone text,
    address text,
    user_id uuid REFERENCES users(id)  -- để RLS
);

-- =====================
-- BẢNG NHÂN VIÊN
-- =====================
CREATE TABLE employees (
    employee_id text PRIMARY KEY,
    name text,
    sex text NOT NULL,
    email text NOT NULL,
    phone text,
    position text,
    password text NOT NULL,
    hire_date date
);

-- =====================
-- BẢNG NHÀ CUNG CẤP
-- =====================
CREATE TABLE suppliers (
    supplier_id text PRIMARY KEY,
    name text NOT NULL,
    phone text,
    email text,
    address text
);

-- =====================
-- BẢNG SẢN PHẨM
-- =====================
CREATE TABLE products (
    product_id text PRIMARY KEY,
    name text NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    quantity int NOT NULL DEFAULT 0,
    supplier_id text REFERENCES suppliers(supplier_id),
    user_id uuid REFERENCES users(id)  -- để RLS
);

-- =====================
-- BẢNG ĐƠN HÀNG
-- =====================
CREATE TABLE orders (
    order_id text PRIMARY KEY,
    customer_id text REFERENCES customers(customer_id),
    order_date timestamptz DEFAULT now(),
    status text DEFAULT 'Pending' CHECK (status IN ('Cancelled','Completed','Processing','Pending')),
    total_price numeric(10,2) DEFAULT 0,
    user_id uuid REFERENCES users(id)  -- để RLS
);

-- =====================
-- BẢNG CHI TIẾT ĐƠN HÀNG
-- =====================
CREATE TABLE orderdetails (
    id serial PRIMARY KEY,
    order_id text REFERENCES orders(order_id),
    product_id text REFERENCES products(product_id),
    quantity int NOT NULL,
    price numeric(10,2) NOT NULL,
    user_id uuid REFERENCES users(id)  -- để RLS
);

--Bảng groups — Nhóm người dùng
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamp default now()
);
-- Bảng group_members — Thành viên nhóm + phân quyền=====================
create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'manager', 'member')),
  created_at timestamp default now(),

  unique (group_id, user_id)
);
--Bảng tasks — Nhiệm vụ =====================
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  status text not null default 'todo'
    check (status in ('todo','in_progress','done','rejected')),
  priority text default 'normal'
    check (priority in ('low','normal','high')),

  created_by uuid references auth.users(id),
  assigned_to uuid references auth.users(id),
  group_id uuid not null references public.groups(id),

  due_date timestamp,
  created_at timestamp default now(),
  updated_at timestamp default now()
);
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_tasks_updated_at
before update on public.tasks
for each row
execute procedure update_updated_at();
--Bảng task_reviews — Đánh giá nhiệm vụ =====================
create table if not exists public.task_reviews (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  reviewer_id uuid references auth.users(id),
  comment text,
  rating int check (rating between 1 and 5),
  created_at timestamp default now()
);
--
--Bảng notifications — Thông báo realtime   =====================
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,

  title text not null,
  message text,
  type text default 'info'
    check (type in ('alert','task','shift','inventory','info')),

  is_read boolean default false,

  created_at timestamp default now()
);

CREATE TABLE shifts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  name text NOT NULL,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  created_by uuid REFERENCES public.users(id),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE shift_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_id uuid NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role text DEFAULT 'member',
  UNIQUE(shift_id, user_id)
);


INSERT INTO "employees" ("employee_id", "name", "sex", "email", "phone", "position", "password", "hire_date") VALUES
('ST001', 'Ngô Minh An', 'Nam', 'ducminh@gmail.com', '0333333333', 'Nhân viên', 'duc123456@', '2022-02-02'::DATE),
('ST003', 'Nguyễn Thị Thư', 'Nữ', 'thunguyen@gmail.com', '0987654234', 'Quản lý', 'thu123456@', '2025-02-12'::DATE),
('ST004', 'Nguyễn Văn An', 'Nam', 'nam@gmail.com', '044444444', 'Quản lý', 'n12345', '2022-12-12'::DATE),
('ST006', 'Bùi Văn N', 'Nam', 'n.bui@email.com', '0854321098', 'Quản lý', 'pass567', '2024-02-14' :: DATE),
('ST007', 'Đỗ Thị O', 'Nữ', 'o.do@email.com', '0843210987', 'Thu ngân', 'pass890', '2024-03-10' :: DATE),
 ('ST008', 'Vũ Hải P', 'Nữ', 'p.vu@email.com', '0832109876', 'Nhân viên bán hàng', 'pass123', '2024-04-20' :: DATE),
 ('ST009', 'Ngô Hồng Q', 'Nam', 'q.ngo@email.com', '0821098765', 'Nhân viên kho hàng', 'pass456', '1211-12-12' :: DATE),
 ('ST010', 'Trịnh Minh R', 'Nam', 'r.trinh@email.com', '08109876541212', 'Nhân viên bán ', N'pass789', N'1212-12-12' :: DATE),
 ('ST011', 'Trần Thị B', 'Nữ', 'b.tran@email.com', '0978654321', 'Thu ngân', 'pass456', '2023-02-15' :: DATE),
 ('ST012', 'Lê Văn C', 'Nam', 'c.le@email.com', '0967543210', 'Nhân viên kho', 'pass789', '2023-03-20' :: DATE),
 ('ST013', 'Phạm Minh D', 'Nam', 'd.pham@email.com', '0956432109', 'Nhân viên bán hàng', 'passabc', '2023-04-05' :: DATE),
 ('ST014', 'Hoàng Thị E', 'Nữ', 'e.hoang@email.com', '0945321098', 'Nhân viên bán hàng', 'passxyz', '2023-05-25' :: DATE),
 ('ST015', 'Bùi Anh F', 'Nữ', 'f.bui@email.com', '0934210987', 'Quản lý', 'passqwe', '2023-06-10' :: DATE),
 ('ST016', 'Đỗ Hồng G', 'Nam', 'g.do@email.com', '0923109876', 'Thu ngân', 'passasd', '2023-07-12' :: DATE),
 ('ST017', 'Vũ Trọng H', 'Nam', 'h.vu@email.com', '0912098765', 'Nhân viên kho', N'passzxc', N'2023-08-18' :: DATE),
('ST0222', 'Hồ Văn Đủ', 'Nam', 'dan@gmail.com', '0335067891', 'Nhân viên', 'dan12@gmail/', '2022-12-02' :: DATE),
 ('ST1', 'Ngô Minh Đức', 'Nam', 'minh@gmail.com', '0335067777', 'Quản lí', '123456', '2025-03-07' :: DATE),
 ('ST999', 'Ngô Minh Nam', 'Nam', 'nam@gmail.com', '0345654322', 'Nhân viên', '1222222', '2022-03-04' :: DATE);

 INSERT INTO "customers" ("customer_id", "name", "email", "phone", "address") VALUES
('CS001', 'Lê Văn Đức', 'ka.le@email.com', '0812345679', 'Hòa Bình'),
('CS002', 'Trịnh Minh T', 't.trinh@email.com', '0901234567', 'Bình Dương'),
('CS003', 'Nguyễn Văn U', 'u.nguyen@email.com', '0912345678', 'Hà Nội'),
('CS004', 'Trần Thị V', 'v.tran@email.com', '0923456789', 'Hải Phòng'),
('CS005', 'Lê Văn W', 'w.le@email.com', '0934567890', 'Đà Nẵng'),
('CS006', 'Phạm Hồng X', 'x.pham@email.com', '0945678901', 'Hồ Chí Minh'),
('CS007', 'Hoàng Văn Y', 'y.hoang@email.com', '0956789012', 'Cần Thơ'),
('CS008', 'Bùi Thị Z', 'z.bui@email.com', '0967890123', 'Vũng Tàu'),
('CS009', 'Đỗ Văn AA', 'aa.do@email.com', '0978901234', 'Huế'),
('CS010', 'Vũ Thị BB', 'bb.vu@email.com', '0989012345', 'Bắc Ninh'),
('CS011', 'Ngô Hồng CC', 'cc.ngo@email.com', '0990123456', 'Quảng Ninh'),
('CS012', 'Nguyễn Thị L', 'l.nguyen@email.com', '0823456789', 'Hải Phòng'),
('CS013', 'Trần Minh M', 'm.tran@email.com', '0834567890', 'Đà Nẵng'),
('CS014', 'Phạm Hồng N', 'n.pham@email.com', '0845678901', 'Hồ Chí Minh'),
('CS015', 'Hoàng Văn O', 'o.hoang@email.com', '0856789012', 'Cần Thơ');

INSERT INTO "orders" ("order_id", "customer_id", "order_date", "status", "total_price") VALUES
('OD001', 'CS001', '2022-12-12 00:00:00'::timestamp, 'Pending', 1800000.00),
('OD002', 'CS001', '2024-03-10 17:20:00'::timestamp, 'Pending', 650000.00),
('OD003', 'CS002', '2025-07-12 00:00:00'::timestamp, 'Pending', 99000.00),
('OD004', 'CS002', '2024-03-12 15:00:00'::timestamp, 'Completed', 180000.00),
('OD005', 'CS003', '2025-12-12 00:00:00'::timestamp, 'Completed', 66000.00),
('OD006', 'CS004', '2024-03-14 00:00:00'::timestamp, 'Pending', 1800000.00),
('OD007', 'CS005', '2024-03-15 18:40:00'::timestamp, 'Completed', 3150000.00),
('OD008', 'CS004', '2025-03-14 00:00:00'::timestamp, 'Completed', 44000.00),
('OD009', 'CS002', '2023-02-02 00:00:00'::timestamp, 'Completed', 180000.00),
('OD010', 'CS001', '2025-03-04 00:00:00'::timestamp, 'Completed', 535000.00),
('OD011', 'CS002', '2025-04-02 00:00:00'::timestamp, 'Completed', 36000.00),
('OD012', 'CS003', '2025-03-04 00:00:00'::timestamp, 'Pending', 442000.00),
('OD013', 'CS004', '2025-06-06 00:00:00'::timestamp, 'Cancelled', 132000.00),
('OD014', 'CS001', '2024-04-03 00:00:00'::timestamp, 'Cancelled', 1009000.00),
('OD015', 'CS005', '2025-05-05 00:00:00'::timestamp, 'Completed', 66000.00),
('OD016', 'CS001', '2025-04-01 00:00:00'::timestamp, 'Completed', 231000.00),
('OD017', 'CS002', '2025-05-04 00:00:00'::timestamp, 'Pending', 765000.00),
('OD018', 'CS001', '2025-07-16 00:00:00'::timestamp, 'Completed', 99000.00),
('OD019', 'CS002', '2025-07-15 00:00:00'::timestamp, 'Completed', 138000.00),
('OD020', 'CS004', '2025-07-14 00:00:00'::timestamp, 'Completed', 853000.00),
('OD021', 'CS001', '2025-03-01 00:00:00'::timestamp, 'Completed', 99000.00),
('OD022', 'CS002', '2025-03-01 00:00:00'::timestamp, 'Pending', 100000.00),
('OD023', 'CS003', '2025-03-02 00:00:00'::timestamp, 'Completed', 90000.00),
('OD024', 'CS004', '2025-03-09 00:00:00'::timestamp, 'Completed', 122222.00),
('OD100', 'CS001', '2025-03-01 00:00:00'::timestamp, 'Completed', 890000.00),
('OD101', 'CS002', '2025-03-02 00:00:00'::timestamp, 'Pending', 450000.00),
('OD102', 'CS003', '2025-03-03 00:00:00'::timestamp, 'Completed', 1250000.00),
('OD103', 'CS004', '2025-03-04 00:00:00'::timestamp, 'Cancelled', 720000.00),
('OD104', 'CS005', '2025-03-05 00:00:00'::timestamp, 'Completed', 310000.00),
('OD105', 'CS001', '2025-03-06 00:00:00'::timestamp, 'Pending', 950000.00),
('OD106', 'CS002', '2025-03-07 00:00:00'::timestamp, 'Completed', 1340000.00),
('OD107', 'CS003', '2025-03-08 00:00:00'::timestamp, 'Completed', 220000.00),
('OD108', 'CS004', '2025-03-09 00:00:00'::timestamp, 'Pending', 470000.00),
('OD109', 'CS005', '2025-03-10 00:00:00'::timestamp, 'Completed', 810000.00),
('OD110', 'CS001', '2025-03-11 00:00:00'::timestamp, 'Completed', 930000.00);
-- Bạn có thể tiếp tục theo cùng mẫu này cho các đơn hàng còn lại


INSERT INTO "suppliers" ("supplier_id", "name", "phone", "email", "address") VALUES
('CM001', 'Công ty ABCD', '0901112223', 'contact21@abc.com', 'Hà Nội'),
('CM002', 'Công ty YZ', '0990001111', 'order@yz.com', 'Bắc Ninh'),
('CM003', 'Công ty LMN', '0891112222', 'contact@lmn.com', 'Hà Nội'),
('CM004', 'Công ty OPQ', '0882223333', 'info@opq.com', 'TP.HCM'),
('CM005', 'Công ty RST', '0873334444', 'support@rst.com', 'Đà Nẵng'),
('CM006', 'Công ty UVW', '0864445555', 'sales@uvw.com', 'Hải Phòng'),
('CM007', 'Công ty XYZ2', '0855556666', 'order@xyz2.com', 'Cần Thơ'),
('CM008', 'Công ty ABC2', '0846667777', 'contact@abc2.com', 'Bình Dương'),
('CM009', 'Công ty GHI2', '0837778888', 'info@ghi2.com', 'Huế'),
('CM010', 'Công ty DEF2', '0828889999', 'support@def2.com', 'Nha Trang'),
('CM011', 'Công ty STU2', '0819990000', 'sales@stu2.com', 'Quảng Ninh'),
('CM012', 'Công ty VWX', '0989990000', 'sales@vwx.com', 'Quảng Ninh'),
('CM013', 'Công ty XYZ', '0912223333', 'info@xyz.com', 'TP.HCM'),
('CM014', 'Công ty YZ2', '0800001111', 'order@yz2.com', 'Bắc Ninh'),
('CM015', 'Công ty DEF', '0923334444', 'support@def.com', 'Đà Nẵng'),
('CM016', 'Công ty GHI', '0934445555', 'sales@ghi.com', 'Hải Phòng'),
('CM017', 'Công ty JKL', '0945556666', 'order@jkl.com', 'Cần Thơ'),
('CM018', 'Công ty MNO', '0956667777', 'contact@mno.com', 'Bình Dương'),
('CM019', 'Công ty PQR', '0967778888', 'info@pqr.com', 'Huế'),
('CM021', 'Công ty STU', '0978889999', 'support@stu.com', 'Khánh Hòa');
-- Tiếp tục các nhà cung cấp khác

INSERT INTO "products" ("product_id", "name", "description", "price", "quantity", "supplier_id") VALUES
('PD001', 'Sữa tươi Vinamilk', 'Hộp 1L sữa tươi nguyên chất', 100000.00, 100, 'CM001'),
('PD002', 'Nước ngọt Cocacola', 'Chai siêu tiết kiệm 2,2 lít', 22000.00, 12, 'CM002'),
('PD003', 'Bánh quy Cosy', 'Bánh quy bơ sữa 200g', 33000.00, 150, 'CM003'),
('PD004', 'Nước ngọt CocaCola', 'Lon 330ml', 12000.00, 200, 'CM004'),
('PD005', 'Gạo ST25', 'Bao 5kg gạo ST25', 150000.00, 50, 'CM005'),
('PD006', 'Dầu ăn Neptune', 'Chai 1L dầu ăn', 45000.00, 80, 'CM006');
-- Tiếp tục các sản phẩm khác

INSERT INTO "orderdetails" ("order_id", "product_id", "quantity", "price", "id") VALUES
('OD004', 'PD001', 2, 180000.00, 6),
('OD005', 'PD003', 2, 66000.00, 1024),
('OD008', 'PD002', 2, 44000.00, 1033),
('OD009', 'PD001', 2, 180000.00, 1048),
('OD001', 'PD005', 12, 1800000.00, 1050),
('OD002', 'PD001', 2, 200000.00, 4038),
('OD002', 'PD005', 3, 450000.00, 4039),
('OD003', 'PD003', 3, 99000.00, 4040),
('OD020', 'PD002', 4, 88000.00, 4041),
('OD020', 'PD005', 4, 600000.00, 4042),
('OD020', 'PD003', 5, 165000.00, 4043),
('OD019', 'PD002', 3, 66000.00, 4044),
('OD019', 'PD004', 6, 72000.00, 4045),
('OD010', 'PD001', 4, 400000.00, 4046),
('OD010', 'PD006', 3, 135000.00, 4047),
('OD017', 'PD005', 3, 450000.00, 4048),
('OD015', 'PD003', 2, 66000.00, 4049),
('OD012', 'PD002', 4, 88000.00, 4050),
('OD017', 'PD006', 7, 315000.00, 4051),
('OD012', 'PD006', 4, 180000.00, 4052),
('OD012', 'PD004', 9, 108000.00, 4053),
('OD012', 'PD003', 2, 66000.00, 4054),
('OD014', 'PD001', 8, 800000.00, 4055),
('OD014', 'PD002', 2, 44000.00, 4056),
('OD014', 'PD003', 5, 165000.00, 4057),
('OD007', 'PD005', 21, 3150000.00, 4058),
('OD006', 'PD005', 12, 1800000.00, 4060),
('OD018', 'PD003', 3, 99000.00, 4061),
('OD016', 'PD002', 3, 66000.00, 4062),
('OD016', 'PD003', 5, 165000.00, 4063),
('OD013', 'PD003', 4, 132000.00, 4064),
('OD011', 'PD004', 3, 36000.00, 4065);
-- Tiếp tục cho các chi tiết đơn hàng còn lại
