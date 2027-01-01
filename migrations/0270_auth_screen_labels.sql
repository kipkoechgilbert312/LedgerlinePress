update auth_screen set data = ('{"loginTab":"Sign in","registerTab":"Create account","chooseLabel":"Choose your account","paidLabel":"Paid services"}'::jsonb || data::jsonb)::text where id = 1;
