insert into public.characters(id,slug,optional,public_title_en,public_title_me) values
('charlotte','charlotte',false,'Host / Heir','Domaćica / Nasljednica'),('adrian','adrian',false,'Lawyer / Cousin','Advokat / Rođak'),
('evelyn','evelyn',false,'Journalist / Best Friend','Novinarka / Najbolja prijateljica'),('julian','julian',false,'Club Owner / Former Lover','Vlasnik kluba / Bivši partner'),
('helena','helena',false,'Doctor / Family Friend','Doktorka / Porodična prijateljica'),('lucien','lucien',false,'Art Dealer / Socialite','Trgovac umjetninama / Mondenski gost'),
('mara','mara',true,'Photographer','Fotografkinja') on conflict do nothing;

