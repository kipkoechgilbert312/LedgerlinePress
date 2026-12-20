-- Which methods customers may use to pay for premium services (admin managed)
alter table site_settings add column if not exists service_payment_methods text not null default '["mpesa","paypal","bank"]';
-- PayPal webhook / return auto-confirm (uses existing paypal_* credentials)
alter table site_settings add column if not exists paypal_auto_confirm_services boolean not null default true;
