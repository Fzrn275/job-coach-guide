-- v1.2.1: Google Maps place IDs, so the Directions button opens the exact listing.
-- Found on 21 Dec: searching by address alone opened a list (JKM Sibu), the wrong
-- listing (MCC) or a pin about 5 km away (JKM Sarawak, Kuching).
alter table public.places add column if not exists maps_place_id text;

update public.places set maps_place_id = 'ChIJV6p_Fch_9zERclqfzWU2Ikg' where id = 'jkm-sibu';
update public.places set maps_place_id = 'ChIJH0ks3E3V-TERcIsD7soNwFw' where id = 'mcc-sibu';
update public.places set maps_place_id = 'ChIJ-3T4CiWo-zEREKpGgvU7ma4' where id = 'jkm-sarawak-kch';
