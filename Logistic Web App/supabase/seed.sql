-- Run only after creating customer@raasta.demo and admin@raasta.demo in Supabase Auth.
-- This seed never creates passwords or secrets.
do $$
declare
  customer uuid;
  admin uuid;
  s uuid;
begin
  select id into customer from auth.users where email='customer@raasta.demo';
  select id into admin from auth.users where email='admin@raasta.demo';
  if customer is null then
    raise exception 'Create customer@raasta.demo in Supabase Auth first';
  end;
  if admin is null then
    raise exception 'Create admin@raasta.demo in Supabase Auth first';
  end;
  update public.profiles set role='admin' where id=admin;

  insert into public.shipments(tracking_id,customer_id,sender_name,sender_phone,origin_city,sender_address,receiver_name,receiver_phone,destination_city,receiver_address,category,weight_kg,service_type,declared_value,cod_amount,base_fee,weight_fee,cod_fee,total_shipping_charge,status)
  values
  ('RST-482910',customer,'Demo Sender','03001234567','Karachi','Demo address 1','Demo Receiver','03007654321','Lahore','Demo address 2','Clothing',1.5,'standard',5000,5000,200,50,30,280,'Pending'),
  ('RST-482911',customer,'Demo Sender','03001234567','Karachi','Demo address 1','Demo Receiver','03007654321','Islamabad','Demo address 2','Documents',0.5,'express',1000,0,350,0,0,350,'Picked Up'),
  ('RST-482912',customer,'Demo Sender','03001234567','Hyderabad','Demo address 1','Demo Receiver','03007654321','Faisalabad','Demo address 2','Electronics',2,'standard',12000,8000,200,100,30,330,'In Transit'),
  ('RST-482913',customer,'Demo Sender','03001234567','Lahore','Demo address 1','Demo Receiver','03007654321','Multan','Demo address 2','Fragile',3,'express',9000,0,350,100,0,450,'Out for Delivery'),
  ('RST-482914',customer,'Demo Sender','03001234567','Islamabad','Demo address 1','Demo Receiver','03007654321','Karachi','Demo address 2','Documents',1,'standard',2000,0,200,0,0,200,'Delivered'),
  ('RST-482915',customer,'Demo Sender','03001234567','Faisalabad','Demo address 1','Demo Receiver','03007654321','Hyderabad','Demo address 2','Clothing',2.2,'standard',4000,3000,200,100,30,330,'Delivery Failed'),
  ('RST-482916',customer,'Demo Sender','03001234567','Multan','Demo address 1','Demo Receiver','03007654321','Lahore','Demo address 2','Other',4,'express',7000,0,350,150,0,500,'Returned to Sender'),
  ('RST-482917',customer,'Demo Sender','03001234567','Karachi','Demo address 1','Demo Receiver','03007654321','Islamabad','Demo address 2','Clothing',1,'standard',2500,0,200,0,0,200,'Cancelled')
  on conflict (tracking_id) do nothing;

  for s in select id from public.shipments where tracking_id like 'RST-4829%' loop
    insert into public.shipment_events(shipment_id,status,note,visibility,created_by)
    select s,status,'Seeded demo activity.','public',customer from public.shipments where id=s;
  end loop;

  insert into public.delivery_attempts(shipment_id,outcome,reason,created_by,public_summary)
  select id,'Recipient Unavailable','Recipient was unavailable at the requested time.',admin,'Delivery could not be completed. A new attempt can be arranged.'
  from public.shipments where tracking_id='RST-482915';

  insert into public.delivery_attempts(shipment_id,outcome,reason,created_by,public_summary)
  select id,'Address Issue','The provided address could not be located.',admin,'The address needs confirmation before another attempt.'
  from public.shipments where tracking_id='RST-482915';

  insert into public.support_tickets(shipment_id,customer_id,category,description,status)
  select id,customer,'Delay','The shipment update has not changed for two days.','Open'
  from public.shipments where tracking_id='RST-482912';

  insert into public.support_tickets(shipment_id,customer_id,category,description,status)
  select id,customer,'Incorrect Status','The public status does not match the latest shipment note.','In Review'
  from public.shipments where tracking_id='RST-482913';

  insert into public.support_tickets(shipment_id,customer_id,category,description,status)
  select id,customer,'Missing Parcel','The parcel was not delivered after a failed attempt.','Open'
  from public.shipments where tracking_id='RST-482915';

  insert into public.cod_ledger(shipment_id,seller_id,expected_amount,collection_status,settlement_status)
  select id,customer,cod_amount,'Pending','Pending' from public.shipments where tracking_id in ('RST-482910','RST-482912','RST-482915','RST-482917')
  on conflict (shipment_id) do nothing;
end $$;
