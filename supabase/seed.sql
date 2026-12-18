insert into public.employees (id, name, role, title, email)
values
  ('00000000-0000-4000-8000-000000000001', 'Amit Verma', 'manager', 'Engineering & Operations Lead', 'amit.verma@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000002', 'Aarav Nair', 'employee', 'Frontend Engineer', 'aarav.nair@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000003', 'Priya Sharma', 'employee', 'Backend Engineer', 'priya.sharma@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000004', 'Rohan Kulkarni', 'employee', 'Product Designer', 'rohan.kulkarni@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000005', 'Meera Iyer', 'employee', 'QA Specialist', 'meera.iyer@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000006', 'Kabir Mehta', 'employee', 'Full-Stack Engineer', 'kabir.mehta@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000007', 'Ananya Das', 'employee', 'Data Analyst', 'ananya.das@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000008', 'Vikram Joshi', 'employee', 'DevOps Engineer', 'vikram.joshi@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000009', 'Sneha Patel', 'employee', 'UX Researcher', 'sneha.patel@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000010', 'Devansh Rao', 'employee', 'Backend Engineer', 'devansh.rao@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000011', 'Nisha Gupta', 'employee', 'Technical Writer', 'nisha.gupta@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000012', 'Arjun Menon', 'employee', 'Mobile Engineer', 'arjun.menon@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000013', 'Kavya Reddy', 'employee', 'Support Engineer', 'kavya.reddy@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000014', 'Siddharth Bose', 'employee', 'Security Analyst', 'siddharth.bose@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000015', 'Tara Sengupta', 'employee', 'Product Analyst', 'tara.sengupta@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000016', 'Nikhil Bansal', 'employee', 'Frontend Engineer', 'nikhil.bansal@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000017', 'Ishita Kapoor', 'employee', 'Operations Coordinator', 'ishita.kapoor@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000018', 'Karan Malhotra', 'employee', 'Systems Engineer', 'karan.malhotra@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000019', 'Divya Krishnan', 'employee', 'QA Engineer', 'divya.krishnan@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000020', 'Rahul Tiwari', 'employee', 'Full-Stack Engineer', 'rahul.tiwari@crystalgroup.internal'),
  ('00000000-0000-4000-8000-000000000021', 'Pooja Deshmukh', 'employee', 'Design Systems Lead', 'pooja.deshmukh@crystalgroup.internal')
on conflict (email) do nothing;

insert into public.reviews (employee_id, reviewer_id, month, output_quality, attendance, teamwork, comment, ai_assisted)
values
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', '2026-10-01', 4, 4, 4, 'Shipped the billing table refactor cleanly. Good async handoffs with backend.', false),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', '2026-11-01', 5, 4, 5, 'Led the accessibility pass on checkout forms and mentored two teammates on keyboard focus patterns.', true),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000001', '2026-10-01', 4, 3, 4, 'Solid API latency reductions. Missed two morning standups without prior notice.', false),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000001', '2026-11-01', 5, 5, 4, 'Zero missed check-ins this month and delivered the webhook retry queue ahead of schedule.', true),
  ('00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000001', '2026-10-01', 4, 5, 3, 'Strong component specs, though design reviews ran late when feedback was left until Friday.', false),
  ('00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000001', '2026-11-01', 4, 5, 4, 'Much smoother mid-week pairing with engineering; prototype handoff was clear.', false)
on conflict (employee_id, month) do nothing;
