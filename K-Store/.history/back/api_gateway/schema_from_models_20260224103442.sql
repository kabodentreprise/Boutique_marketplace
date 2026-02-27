-- SQL generated from back/api_gateway/models.py
-- Target dialect: PostgreSQL
-- Tables are grouped by schema.
-- Foreign keys are added after all table creations to avoid cross-schema ordering issues.
-- Note: unresolved FK reference(s) in models: public.entreprise.id
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE SCHEMA IF NOT EXISTS public;
CREATE SCHEMA IF NOT EXISTS boutique;
CREATE SCHEMA IF NOT EXISTS messagerie;
CREATE SCHEMA IF NOT EXISTS notification;
CREATE SCHEMA IF NOT EXISTS restaurant;

-- ====================
-- SCHEMA: public
-- ====================


CREATE TABLE public.utilisateur (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	username VARCHAR(150) NOT NULL, 
	email VARCHAR(100) NOT NULL, 
	statut VARCHAR(20) DEFAULT 'Actif'::character varying NOT NULL, 
	is_active BOOLEAN DEFAULT true NOT NULL, 
	is_utilisateur_verifie BOOLEAN DEFAULT true NOT NULL, 
	is_livreur BOOLEAN DEFAULT false NOT NULL, 
	is_user BOOLEAN DEFAULT true NOT NULL, 
	is_entreprise BOOLEAN DEFAULT false NOT NULL, 
	is_admin BOOLEAN DEFAULT false NOT NULL, 
	is_super_admin BOOLEAN DEFAULT false NOT NULL, 
	nom VARCHAR(100), 
	prenoms VARCHAR(100), 
	mot_de_passe VARCHAR(255), 
	email_verified_at TIMESTAMP WITH TIME ZONE, 
	token_confirmation_email VARCHAR(255), 
	date_exp_token_confirmation_email TIMESTAMP WITH TIME ZONE, 
	genre VARCHAR(10), 
	photo BYTEA, 
	date_nais DATE, 
	pays VARCHAR(100), 
	ville VARCHAR(100), 
	telephone VARCHAR(20), 
	biographie TEXT, 
	otp_code VARCHAR(5), 
	badge VARCHAR(50) DEFAULT 'Aucun'::character varying, 
	delivery_address VARCHAR(255), 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_sup TIMESTAMP WITHOUT TIME ZONE, 
	CONSTRAINT utilisateur_pk PRIMARY KEY (id), 
	CONSTRAINT utilisateur_badge_check CHECK (badge::text = ANY (ARRAY['Aucun'::character varying, 'Bronze'::character varying, 'Argent'::character varying, 'Or'::character varying, 'Platine'::character varying, 'Diamant'::character varying]::text[])), 
	CONSTRAINT utilisateur_genre_check CHECK (genre::text = ANY (ARRAY['Homme'::character varying, 'Femme'::character varying, 'Autre'::character varying]::text[])), 
	CONSTRAINT utilisateur_constr_email_check CHECK (length(email::text) <= 255 AND email::text ~* '^[A-Za-z0-9._%%%%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,4}$'::text), 
	CONSTRAINT utilisateur_constr_statut CHECK (statut::text = ANY (ARRAY['Actif'::character varying, 'Suspendu'::character varying, 'Supprimé'::character varying]::text[])), 
	CONSTRAINT utilisateur_constr_email UNIQUE (email)
);


CREATE TABLE public.a_propos (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	titre VARCHAR(255), 
	qui_sommes_nous TEXT, 
	objectifs TEXT, 
	vision TEXT, 
	photo BYTEA, 
	signature VARCHAR(100), 
	is_active BOOLEAN DEFAULT false, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	id_utilisateur VARCHAR(12), 
	PRIMARY KEY (id)
);


CREATE TABLE public.categorie_evenements (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	titre VARCHAR(255), 
	description TEXT, 
	id_utilisateur VARCHAR(12), 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	PRIMARY KEY (id)
);


CREATE TABLE public.categorie_publication (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	titre VARCHAR(255), 
	description TEXT, 
	id_utilisateur VARCHAR(12), 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	PRIMARY KEY (id)
);


CREATE TABLE public.charte (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	titre VARCHAR(255), 
	description TEXT, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	nom VARCHAR(100), 
	prenom VARCHAR(100), 
	poste VARCHAR(100), 
	signature TEXT, 
	id_utilisateur VARCHAR(12), 
	PRIMARY KEY (id)
);


CREATE TABLE public.historique_connexion (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur VARCHAR(12), 
	date_connexion TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_deconnexion TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	est_reussi BOOLEAN DEFAULT true, 
	adresse_ip VARCHAR(45), 
	navigateur VARCHAR(255), 
	systeme_exploitation VARCHAR(255), 
	localisation VARCHAR(255), 
	appareil VARCHAR(255), 
	CONSTRAINT historique_connexion_pkey PRIMARY KEY (id)
);


CREATE TABLE public.information (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	titre VARCHAR(255) NOT NULL, 
	contenu TEXT NOT NULL, 
	type VARCHAR(50) DEFAULT 'générale'::character varying, 
	image BYTEA, 
	est_active BOOLEAN DEFAULT true, 
	date_debut TIMESTAMP WITHOUT TIME ZONE, 
	date_fin TIMESTAMP WITHOUT TIME ZONE, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	id_utilisateur VARCHAR(12), 
	CONSTRAINT information_pkey PRIMARY KEY (id)
);


CREATE TABLE public.motdepasseoublie (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur VARCHAR(12), 
	updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	token_reinitialisation_mdp VARCHAR(255), 
	date_exp_token_reinitialisation TIMESTAMP WITHOUT TIME ZONE, 
	CONSTRAINT motdepasseoublie_pkey PRIMARY KEY (id)
);


CREATE TABLE public.motivation (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	description TEXT NOT NULL, 
	titre VARCHAR(255), 
	id_utilisateur VARCHAR(12), 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	PRIMARY KEY (id)
);


CREATE TABLE public.password_reset_token (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	token VARCHAR(255) NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	expires_at TIMESTAMP WITHOUT TIME ZONE, 
	CONSTRAINT password_reset_token_pkey PRIMARY KEY (id), 
	UNIQUE (token)
);


CREATE TABLE public.politique_utilisation (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	titre VARCHAR(255) NOT NULL, 
	contenu TEXT NOT NULL, 
	version VARCHAR(255) NOT NULL, 
	date_publication TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	est_active BOOLEAN DEFAULT true NOT NULL, 
	plateforme VARCHAR(50) DEFAULT 'toutes' NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	CONSTRAINT politique_utilisation_pk PRIMARY KEY (id), 
	CONSTRAINT politique_utilisation_plateforme_check CHECK (plateforme IN ('Osons', 'Restaurant','K-Store','K-Chat', 'toutes'))
);


CREATE TABLE public.publicite (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	titre VARCHAR(255) NOT NULL, 
	description TEXT, 
	image BYTEA, 
	logo_entreprise BYTEA, 
	url_cible VARCHAR(255), 
	type VARCHAR(50) DEFAULT 'banniere'::character varying, 
	est_active BOOLEAN DEFAULT true, 
	date_debut TIMESTAMP WITHOUT TIME ZONE, 
	date_fin TIMESTAMP WITHOUT TIME ZONE, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	id_utilisateur VARCHAR(12), 
	CONSTRAINT publicite_pkey PRIMARY KEY (id)
);


CREATE TABLE public.story (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	utilisateur_id VARCHAR(12) NOT NULL, 
	type_contenu VARCHAR(20) NOT NULL, 
	visibilite VARCHAR(20) DEFAULT 'public'::character varying NOT NULL, 
	duree INTEGER DEFAULT 15, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	est_visible BOOLEAN DEFAULT true, 
	contenu_texte TEXT, 
	medias BYTEA, 
	type_medias VARCHAR(50), 
	date_expiration TIMESTAMP WITHOUT TIME ZONE, 
	CONSTRAINT story_pkey PRIMARY KEY (id), 
	CONSTRAINT story_type_contenu_check CHECK (type_contenu::text = ANY (ARRAY['texte'::character varying, 'image'::character varying, 'video'::character varying, 'audio'::character varying, 'texte_audio'::character varying, 'musique'::character varying]::text[])), 
	CONSTRAINT story_type_medias_check CHECK (type_medias::text = ANY (ARRAY['image'::character varying, 'video'::character varying, 'audio'::character varying, 'texte_audio'::character varying, 'musique'::character varying]::text[])), 
	CONSTRAINT story_visibilite_check CHECK (visibilite::text = ANY (ARRAY['public'::character varying, 'prive'::character varying, 'followers'::character varying, 'groupe'::character varying, 'autre'::character varying]::text[]))
);


CREATE TABLE public.suivi_utilisateur (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_suiveur VARCHAR(12) NOT NULL, 
	id_suivi VARCHAR(12) NOT NULL, 
	date_suivi TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	CONSTRAINT suivi_utilisateur_pkey PRIMARY KEY (id), 
	CONSTRAINT suivi_utilisateur_check CHECK (id_suiveur <> id_suivi), 
	CONSTRAINT unique_suivi UNIQUE (id_suiveur, id_suivi)
);


CREATE TABLE public.acceptation_politique (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	date_acceptation TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	lu_et_accepte BOOLEAN DEFAULT false NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	id_politique VARCHAR(12) NOT NULL, 
	CONSTRAINT acceptation_politique_pk PRIMARY KEY (id)
);


CREATE TABLE public.evenement (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	titre VARCHAR(255), 
	description TEXT, 
	lien TEXT, 
	type VARCHAR(20), 
	photo BYTEA, 
	date DATE, 
	is_valide BOOLEAN DEFAULT false, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_sup TIMESTAMP WITHOUT TIME ZONE, 
	lien_pub TEXT, 
	id_utilisateur VARCHAR(12), 
	id_categorie_evenements VARCHAR(12), 
	PRIMARY KEY (id), 
	CONSTRAINT evenement_type_check CHECK (type::text = ANY (ARRAY['presentiel'::character varying, 'online'::character varying]::text[]))
);


CREATE TABLE public.publication (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	titre VARCHAR(255), 
	description TEXT, 
	photo BYTEA, 
	lien_pub TEXT, 
	is_valide BOOLEAN DEFAULT false, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_sup TIMESTAMP WITHOUT TIME ZONE, 
	id_utilisateur VARCHAR(12), 
	id_categorie_publication VARCHAR(12), 
	PRIMARY KEY (id)
);


CREATE TABLE public.commentaire (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	description TEXT NOT NULL, 
	is_valide BOOLEAN DEFAULT false, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_sup TIMESTAMP WITHOUT TIME ZONE, 
	id_utilisateur VARCHAR(12), 
	id_publication VARCHAR(12), 
	id_product VARCHAR(12), 
	id_evenement VARCHAR(12), 
	PRIMARY KEY (id)
);


CREATE TABLE public.favori (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	id_publication VARCHAR(12), 
	id_product VARCHAR(12), 
	id_evenement VARCHAR(12), 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	PRIMARY KEY (id), 
	CONSTRAINT favori_unique CHECK (((id_publication IS NOT NULL)::integer + (id_product IS NOT NULL)::integer + (id_evenement IS NOT NULL)::integer) = 1)
);


CREATE TABLE public.participation_evenement (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur VARCHAR(12), 
	id_evenement VARCHAR(12), 
	statut VARCHAR(20), 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	PRIMARY KEY (id), 
	CONSTRAINT participation_evenement_statut_check CHECK (statut::text = ANY (ARRAY['intéressé'::character varying, 'participe'::character varying]::text[]))
);


CREATE TABLE public.reponsecommentaire (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	description TEXT NOT NULL, 
	is_valide BOOLEAN DEFAULT false, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_sup TIMESTAMP WITHOUT TIME ZONE, 
	id_utilisateur VARCHAR(12), 
	id_commentaire VARCHAR(12), 
	PRIMARY KEY (id)
);


CREATE TABLE public.mention (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur_mentionne VARCHAR(12) NOT NULL, 
	mention_speciale VARCHAR(20), 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	id_commentaire VARCHAR(12), 
	id_reponse_commentaire VARCHAR(12), 
	id_publication VARCHAR(12), 
	id_message VARCHAR(12), 
	id_groupe VARCHAR(12), 
	id_evenement VARCHAR(12), 
	CONSTRAINT mention_pkey PRIMARY KEY (id), 
	CONSTRAINT mention_mention_speciale_check CHECK (mention_speciale::text = ANY (ARRAY['toutlemonde'::character varying, 'followers'::character varying, 'admin'::character varying, 'superadmin'::character varying, 'alaune'::character varying, 'membre'::character varying, 'autre'::character varying]::text[]))
);


CREATE TABLE public.reaction (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	type VARCHAR(20), 
	id_utilisateur VARCHAR(12), 
	id_publication VARCHAR(12), 
	id_commentaire VARCHAR(12), 
	id_product VARCHAR(12), 
	id_evenement VARCHAR(12), 
	id_reponsecommentaire VARCHAR(12), 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	PRIMARY KEY (id), 
	CONSTRAINT reaction_type_check CHECK (type::text = ANY (ARRAY['like'::character varying, 'adore'::character varying, 'smile'::character varying, 'heart'::character varying]::text[]))
);

-- ====================
-- SCHEMA: boutique
-- ====================


CREATE TABLE boutique.footer_settings (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	address VARCHAR(255) NOT NULL, 
	phone_number VARCHAR(255) NOT NULL, 
	email VARCHAR(255) NOT NULL, 
	title VARCHAR(255) NOT NULL, 
	history_title VARCHAR(255) NOT NULL, 
	history_content TEXT NOT NULL, 
	boutique_today_title VARCHAR(255) NOT NULL, 
	boutique_today_content TEXT NOT NULL, 
	achievements_title VARCHAR(255) NOT NULL, 
	achievements_content TEXT NOT NULL, 
	copyright VARCHAR(255) NOT NULL, 
	CONSTRAINT footer_settings_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.tva_settings (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	tva_rate NUMERIC(5, 2) NOT NULL, 
	is_active BOOLEAN DEFAULT false NOT NULL, 
	updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	updated_by VARCHAR(255), 
	CONSTRAINT tva_settings_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.categories (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	name VARCHAR(100) NOT NULL, 
	id_utilisateur VARCHAR(12), 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	CONSTRAINT categories_pkey PRIMARY KEY (id), 
	CONSTRAINT categories_name_key UNIQUE (name)
);


CREATE TABLE boutique.donation (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	montant NUMERIC(10, 2), 
	CONSTRAINT donation_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.entreprise (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	nom VARCHAR(100) NOT NULL, 
	description TEXT, 
	statut_juridique VARCHAR(255), 
	adresse VARCHAR(255), 
	telephone VARCHAR(20), 
	email VARCHAR(255), 
	numero_ifu VARCHAR(13), 
	numero_rccm VARCHAR(50), 
	nom_responsable_entreprise VARCHAR(50), 
	prenoms_responsable_entreprise VARCHAR(255), 
	telephone_responsable_entreprise VARCHAR(20), 
	site_web VARCHAR(255), 
	logo BYTEA, 
	date_creation_entreprise TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	id_utilisateur VARCHAR(12), 
	updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	CONSTRAINT entreprise_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.orders (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	assigned_livreur_id VARCHAR(12) NOT NULL, 
	status VARCHAR(50) NOT NULL, 
	tva_amount NUMERIC(10, 2) NOT NULL, 
	shipping_cost NUMERIC(10, 2) NOT NULL, 
	total NUMERIC(10, 2) NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	updated_by VARCHAR(255) NOT NULL, 
	delivery_address VARCHAR(255) NOT NULL, 
	CONSTRAINT orders_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.prixlivraison (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	ville VARCHAR(255), 
	prix NUMERIC(10, 2), 
	CONSTRAINT prixlivraison_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.entreprise_wallet (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_entreprise VARCHAR(12) NOT NULL, 
	pending_balance NUMERIC(10, 2) NOT NULL, 
	available_balance NUMERIC(10, 2) NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	CONSTRAINT entreprise_wallet_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.entreprise_withdrawals (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_entreprise VARCHAR(12) NOT NULL, 
	requested_gross_amount NUMERIC(12, 2) NOT NULL, 
	fee_rate_snapshot NUMERIC(5, 2) NOT NULL, 
	fee_amount NUMERIC(12, 2) NOT NULL, 
	net_paid_amount NUMERIC(12, 2) NOT NULL, 
	status VARCHAR(30) NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	CONSTRAINT entreprise_withdrawals_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.facture (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	order_id VARCHAR(12) NOT NULL, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	id_donation VARCHAR(12), 
	total NUMERIC(10, 2), 
	reference VARCHAR(100), 
	description VARCHAR(255), 
	id_transaction VARCHAR(20), 
	CONSTRAINT facture_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.order_history (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	order_id VARCHAR(12) NOT NULL, 
	ancien_statut TEXT NOT NULL, 
	nouveau_statut TEXT NOT NULL, 
	modifie_par VARCHAR(255) NOT NULL, 
	role VARCHAR(255) NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	CONSTRAINT order_history_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.orders_entreprise (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	order_id VARCHAR(12) NOT NULL, 
	id_entreprise VARCHAR(12) NOT NULL, 
	subtotal_products NUMERIC(10, 2) NOT NULL, 
	status VARCHAR(50) NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	CONSTRAINT orders_entreprise_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.payments (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	order_id VARCHAR(12) NOT NULL, 
	status TEXT NOT NULL, 
	transaction_id VARCHAR(50) NOT NULL, 
	amount NUMERIC(10, 2) NOT NULL, 
	customer_phone VARCHAR(255) NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	CONSTRAINT payments_pkey PRIMARY KEY (id), 
	CONSTRAINT payments_transaction_id_key UNIQUE (transaction_id)
);


CREATE TABLE boutique.products (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	name VARCHAR(255) NOT NULL, 
	price NUMERIC(10, 2) NOT NULL, 
	quantity INTEGER NOT NULL, 
	id_entreprise VARCHAR(12), 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	description TEXT, 
	id_categorie VARCHAR(12), 
	image_url VARCHAR(255), 
	CONSTRAINT products_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.cart_items (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	id_entreprise VARCHAR(12), 
	id_product VARCHAR(12) NOT NULL, 
	quantity INTEGER NOT NULL, 
	CONSTRAINT cart_items_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.entreprise_wallet_ledger (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_entreprise VARCHAR(12) NOT NULL, 
	id_order_entreprise VARCHAR(12) NOT NULL, 
	id_withdrawal VARCHAR(12), 
	movement_type VARCHAR(20) NOT NULL, 
	amount NUMERIC(10, 2) NOT NULL, 
	description TEXT, 
	created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	CONSTRAINT entreprise_wallet_ledger_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.favorites (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	id_entreprise VARCHAR(12), 
	id_product VARCHAR(12) NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	CONSTRAINT favorites_pkey PRIMARY KEY (id), 
	CONSTRAINT favorites_id_utilisateur_id_product_key UNIQUE (id_utilisateur, id_product)
);


CREATE TABLE boutique.order_items (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	order_id VARCHAR(12) NOT NULL, 
	id_entreprise VARCHAR(12) NOT NULL, 
	product_id VARCHAR(12) NOT NULL, 
	product_name_snapshot VARCHAR(255) NOT NULL, 
	unit_price_snapshot NUMERIC(10, 2) NOT NULL, 
	quantity INTEGER NOT NULL, 
	line_total NUMERIC(10, 2) NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	CONSTRAINT order_items_pkey PRIMARY KEY (id), 
	CHECK (quantity > 0), 
	CHECK (line_total >= 0), 
	CHECK (unit_price_snapshot >= 0)
);


CREATE TABLE boutique.photo (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_sup TIMESTAMP WITHOUT TIME ZONE, 
	image BYTEA, 
	id_product VARCHAR(12), 
	id_utilisateur VARCHAR(12), 
	id_entreprise VARCHAR(12), 
	CONSTRAINT photo_pkey PRIMARY KEY (id)
);


CREATE TABLE boutique.reviews (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	id_entreprise VARCHAR(12), 
	id_product VARCHAR(12) NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	rating INTEGER, 
	comment TEXT, 
	CONSTRAINT reviews_pkey PRIMARY KEY (id)
);

-- ====================
-- SCHEMA: messagerie
-- ====================


CREATE TABLE messagerie.groupe (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	name VARCHAR(255) NOT NULL, 
	creator VARCHAR(255) NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	CONSTRAINT groupe_pkey PRIMARY KEY (id)
);


CREATE TABLE messagerie.room (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	member1 VARCHAR(255) NOT NULL, 
	member2 VARCHAR(255) NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	CONSTRAINT room_pkey PRIMARY KEY (id)
);


CREATE TABLE messagerie.groupe_members (
	id_groupe VARCHAR(12) NOT NULL, 
	member VARCHAR(255) NOT NULL, 
	CONSTRAINT groupe_members_pkey PRIMARY KEY (id_groupe, member)
);


CREATE TABLE messagerie.message (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	sender VARCHAR(255) NOT NULL, 
	id_room VARCHAR(12) NOT NULL, 
	type VARCHAR(20) DEFAULT 'text'::character varying, 
	seen BOOLEAN DEFAULT false, 
	created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_sup TIMESTAMP WITHOUT TIME ZONE, 
	message TEXT, 
	audio BYTEA, 
	file BYTEA, 
	image BYTEA, 
	video BYTEA, 
	id_groupe VARCHAR(12), 
	CONSTRAINT message_pkey PRIMARY KEY (id)
);


CREATE TABLE messagerie.notification (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	type VARCHAR(50) NOT NULL, 
	est_lu BOOLEAN DEFAULT false, 
	created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	id_groupe VARCHAR(12), 
	CONSTRAINT notification_messagerie_pkey PRIMARY KEY (id)
);

-- ====================
-- SCHEMA: notification
-- ====================


CREATE TABLE notification.notification (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	type VARCHAR(50) NOT NULL, 
	est_lu BOOLEAN DEFAULT false, 
	est_globale BOOLEAN DEFAULT false, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
	date_lecture TIMESTAMP WITHOUT TIME ZONE, 
	id_utilisateur VARCHAR(12), 
	id_publication VARCHAR(12), 
	id_product VARCHAR(12), 
	id_evenement VARCHAR(12), 
	id_commentaire VARCHAR(12), 
	id_reponsecommentaire VARCHAR(12), 
	id_message VARCHAR(12), 
	id_groupe VARCHAR(12), 
	id_reaction VARCHAR(12), 
	id_historique_connexion VARCHAR(12), 
	id_mention VARCHAR(12), 
	id_suivi_utilisateur VARCHAR(12), 
	CONSTRAINT notification_pkey PRIMARY KEY (id), 
	CONSTRAINT notification_type_check CHECK (type::text = ANY (ARRAY['info'::character varying, 'alerte'::character varying, 'warning'::character varying, 'promotion'::character varying, 'evenement'::character varying, 'systeme'::character varying]::text[]))
);

-- ====================
-- SCHEMA: restaurant
-- ====================


CREATE TABLE restaurant.categories (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	name VARCHAR(100) NOT NULL, 
	CONSTRAINT categories_pkey PRIMARY KEY (id), 
	CONSTRAINT categories_name_key UNIQUE (name)
);


CREATE TABLE restaurant.company_metrics (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	total_revenue_deductions NUMERIC(10, 2) NOT NULL, 
	CONSTRAINT company_metrics_pkey PRIMARY KEY (id)
);


CREATE TABLE restaurant.footer_settings (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	address VARCHAR(255) NOT NULL, 
	phone_number VARCHAR(255) NOT NULL, 
	email VARCHAR(255) NOT NULL, 
	title VARCHAR(255) NOT NULL, 
	history_title VARCHAR(255) NOT NULL, 
	history_content TEXT NOT NULL, 
	restaurant_today_title VARCHAR(255) NOT NULL, 
	restaurant_today_content TEXT NOT NULL, 
	achievements_title VARCHAR(255) NOT NULL, 
	achievements_content TEXT NOT NULL, 
	CONSTRAINT footer_settings_pkey PRIMARY KEY (id)
);


CREATE TABLE restaurant.livreur_localisation (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	livreur_id VARCHAR(12) NOT NULL, 
	latitude NUMERIC(10, 6) NOT NULL, 
	longitude NUMERIC(10, 6) NOT NULL, 
	timestamp TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	CONSTRAINT livreur_localisation_pkey PRIMARY KEY (id)
);


CREATE TABLE restaurant.menus (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	name VARCHAR(100) NOT NULL, 
	image_url VARCHAR(255) NOT NULL, 
	price NUMERIC(10, 2) NOT NULL, 
	is_favorite BOOLEAN NOT NULL, 
	description VARCHAR(255) NOT NULL, 
	category_id VARCHAR(12) NOT NULL, 
	CONSTRAINT menus_pkey PRIMARY KEY (id)
);


CREATE TABLE restaurant.orders (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	user_id VARCHAR(12) NOT NULL, 
	assigned_livreur_id VARCHAR(12) NOT NULL, 
	status VARCHAR(50) NOT NULL, 
	tva_amount NUMERIC(10, 2) NOT NULL, 
	total NUMERIC(10, 2) NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	updated_by VARCHAR(255) NOT NULL, 
	delivery_address VARCHAR(255) NOT NULL, 
	admin_id_prepa VARCHAR(12) NOT NULL, 
	CONSTRAINT orders_pkey PRIMARY KEY (id)
);


CREATE TABLE restaurant.password_reset_tokens (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	token VARCHAR(255) NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	expires_at TIMESTAMP WITHOUT TIME ZONE, 
	CONSTRAINT password_reset_token_pkey PRIMARY KEY (id), 
	UNIQUE (token)
);


CREATE TABLE restaurant.facture (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	id_utilisateur VARCHAR(12) NOT NULL, 
	id_order VARCHAR(12) NOT NULL, 
	total NUMERIC(10, 2) NOT NULL, 
	date_creation TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	date_modif TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	CONSTRAINT facture_pkey PRIMARY KEY (id)
);


CREATE TABLE restaurant.gifts (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	user_id VARCHAR(12) NOT NULL, 
	menu_id VARCHAR(12) NOT NULL, 
	offre TEXT NOT NULL, 
	month_year TEXT NOT NULL, 
	given_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	is_claimed BOOLEAN NOT NULL, 
	claimed_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	given_by_admin_id VARCHAR(12) NOT NULL, 
	CONSTRAINT gifts_pkey PRIMARY KEY (id)
);


CREATE TABLE restaurant.order_history (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	order_id VARCHAR(12) NOT NULL, 
	ancien_statut TEXT NOT NULL, 
	nouveau_statut TEXT NOT NULL, 
	modifie_par VARCHAR(255) NOT NULL, 
	role VARCHAR(255) NOT NULL, 
	timestamp TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	CONSTRAINT order_history_pkey PRIMARY KEY (id)
);


CREATE TABLE restaurant.order_items (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	order_id VARCHAR(12) NOT NULL, 
	menu_id VARCHAR(12) NOT NULL, 
	quantity INTEGER NOT NULL, 
	CONSTRAINT order_items_pkey PRIMARY KEY (id)
);


CREATE TABLE restaurant.payments (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	order_id VARCHAR(12) NOT NULL, 
	status TEXT NOT NULL, 
	transaction_id VARCHAR(50) NOT NULL, 
	amount NUMERIC(10, 2) NOT NULL, 
	customer_phone VARCHAR(255) NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	CONSTRAINT payments_pkey PRIMARY KEY (id)
);


CREATE TABLE restaurant.notifications (
	id VARCHAR(12) DEFAULT encode(gen_random_bytes(6), 'hex'::text) NOT NULL, 
	user_id VARCHAR(12) NOT NULL, 
	message TEXT NOT NULL, 
	type TEXT NOT NULL, 
	timestamp TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	read BOOLEAN NOT NULL, 
	menu_id VARCHAR(12) NOT NULL, 
	order_id VARCHAR(12) NOT NULL, 
	gift_id VARCHAR(12) NOT NULL, 
	expire_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	extra_data TEXT NOT NULL, 
	CONSTRAINT notifications_pkey PRIMARY KEY (id)
);

-- INDEXES: public
CREATE INDEX idx_utilisateur_username ON public.utilisateur (username);
CREATE INDEX idx_utilisateur_email ON public.utilisateur (email);
CREATE INDEX idx_password_reset_token_utilisateur ON public.password_reset_token (id_utilisateur);
CREATE INDEX idx_evenement_utilisateur ON public.evenement (id_utilisateur);
CREATE INDEX idx_publication_utilisateur ON public.publication (id_utilisateur);
CREATE INDEX idx_commentaire_publication ON public.commentaire (id_publication);
CREATE INDEX idx_commentaire_utilisateur ON public.commentaire (id_utilisateur);
CREATE INDEX idx_commentaire_product ON public.commentaire (id_product);
CREATE INDEX idx_commentaire_evenement ON public.commentaire (id_evenement);
CREATE INDEX idx_participation_evenement ON public.participation_evenement (id_evenement);
CREATE INDEX idx_reponsecommentaire_utilisateur ON public.reponsecommentaire (id_utilisateur);
CREATE INDEX idx_reponsecommentaire_commentaire ON public.reponsecommentaire (id_commentaire);
CREATE INDEX idx_reaction_utilisateur ON public.reaction (id_utilisateur);
CREATE INDEX idx_reaction_commentaire ON public.reaction (id_commentaire);
CREATE INDEX idx_reaction_product ON public.reaction (id_product);
CREATE INDEX idx_reaction_evenement ON public.reaction (id_evenement);
CREATE INDEX idx_reaction_publication ON public.reaction (id_publication);

-- INDEXES: boutique
CREATE INDEX idx_donation_utilisateur ON boutique.donation (id_utilisateur);
CREATE INDEX idx_entreprise_utilisateur ON boutique.entreprise (id_utilisateur);
CREATE INDEX idx_prixlivraison_utilisateur ON boutique.prixlivraison (id_utilisateur);
CREATE INDEX idx_facture_donation ON boutique.facture (id_donation);
CREATE INDEX idx_facture_utilisateur ON boutique.facture (id_utilisateur);
CREATE INDEX idx_photo_product ON boutique.photo (id_product);
CREATE INDEX idx_photo_utilisateur ON boutique.photo (id_utilisateur);

-- INDEXES: restaurant
CREATE INDEX idx_password_reset_token_utilisateur ON restaurant.password_reset_tokens (id_utilisateur);

-- FOREIGN KEYS
ALTER TABLE public.a_propos ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE public.categorie_evenements ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE public.categorie_publication ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE public.charte ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE public.historique_connexion ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE public.information ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE public.motdepasseoublie ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE public.motivation ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE public.password_reset_token ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE public.politique_utilisation ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE public.publicite ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE public.story ADD FOREIGN KEY(utilisateur_id) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE public.suivi_utilisateur ADD FOREIGN KEY(id_suivi) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE public.suivi_utilisateur ADD FOREIGN KEY(id_suiveur) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE public.acceptation_politique ADD FOREIGN KEY(id_politique) REFERENCES public.politique_utilisation (id) ON DELETE CASCADE;
ALTER TABLE public.acceptation_politique ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE public.evenement ADD FOREIGN KEY(id_categorie_evenements) REFERENCES public.categorie_evenements (id);
ALTER TABLE public.evenement ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE public.publication ADD FOREIGN KEY(id_categorie_publication) REFERENCES public.categorie_publication (id);
ALTER TABLE public.publication ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE public.commentaire ADD FOREIGN KEY(id_product) REFERENCES boutique.products (id) ON DELETE SET NULL;
ALTER TABLE public.commentaire ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE public.commentaire ADD FOREIGN KEY(id_evenement) REFERENCES public.evenement (id) ON DELETE SET NULL;
ALTER TABLE public.commentaire ADD FOREIGN KEY(id_publication) REFERENCES public.publication (id) ON DELETE RESTRICT;
ALTER TABLE public.favori ADD FOREIGN KEY(id_publication) REFERENCES public.publication (id) ON DELETE SET NULL;
ALTER TABLE public.favori ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE public.favori ADD FOREIGN KEY(id_evenement) REFERENCES public.evenement (id) ON DELETE SET NULL;
ALTER TABLE public.favori ADD FOREIGN KEY(id_product) REFERENCES boutique.products (id) ON DELETE SET NULL;
ALTER TABLE public.participation_evenement ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE public.participation_evenement ADD FOREIGN KEY(id_evenement) REFERENCES public.evenement (id) ON DELETE RESTRICT;
ALTER TABLE public.reponsecommentaire ADD FOREIGN KEY(id_commentaire) REFERENCES public.commentaire (id) ON DELETE RESTRICT;
ALTER TABLE public.reponsecommentaire ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE public.mention ADD FOREIGN KEY(id_evenement) REFERENCES public.evenement (id) ON DELETE CASCADE;
ALTER TABLE public.mention ADD FOREIGN KEY(id_message) REFERENCES messagerie.message (id) ON DELETE CASCADE;
ALTER TABLE public.mention ADD FOREIGN KEY(id_publication) REFERENCES public.publication (id) ON DELETE CASCADE;
ALTER TABLE public.mention ADD FOREIGN KEY(id_reponse_commentaire) REFERENCES public.reponsecommentaire (id) ON DELETE CASCADE;
ALTER TABLE public.mention ADD FOREIGN KEY(id_utilisateur_mentionne) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE public.mention ADD FOREIGN KEY(id_groupe) REFERENCES messagerie.groupe (id) ON DELETE CASCADE;
ALTER TABLE public.mention ADD FOREIGN KEY(id_commentaire) REFERENCES public.commentaire (id) ON DELETE CASCADE;
ALTER TABLE public.reaction ADD FOREIGN KEY(id_publication) REFERENCES public.publication (id) ON DELETE SET NULL;
ALTER TABLE public.reaction ADD FOREIGN KEY(id_product) REFERENCES boutique.products (id) ON DELETE SET NULL;
ALTER TABLE public.reaction ADD FOREIGN KEY(id_commentaire) REFERENCES public.commentaire (id) ON DELETE SET NULL;
ALTER TABLE public.reaction ADD FOREIGN KEY(id_reponsecommentaire) REFERENCES public.reponsecommentaire (id) ON DELETE SET NULL;
ALTER TABLE public.reaction ADD FOREIGN KEY(id_evenement) REFERENCES public.evenement (id) ON DELETE SET NULL;
ALTER TABLE public.reaction ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;

ALTER TABLE boutique.categories ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE boutique.donation ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE boutique.entreprise ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE boutique.orders ADD FOREIGN KEY(assigned_livreur_id) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE boutique.orders ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE boutique.prixlivraison ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE boutique.entreprise_wallet ADD FOREIGN KEY(id_entreprise) REFERENCES boutique.entreprise (id) ON DELETE CASCADE;
ALTER TABLE boutique.entreprise_withdrawals ADD FOREIGN KEY(id_entreprise) REFERENCES boutique.entreprise (id) ON DELETE RESTRICT;
ALTER TABLE boutique.facture ADD FOREIGN KEY(id_donation) REFERENCES boutique.donation (id) ON DELETE RESTRICT;
ALTER TABLE boutique.facture ADD FOREIGN KEY(order_id) REFERENCES boutique.orders (id) ON DELETE RESTRICT;
ALTER TABLE boutique.facture ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE boutique.order_history ADD FOREIGN KEY(order_id) REFERENCES boutique.orders (id) ON DELETE RESTRICT;
ALTER TABLE boutique.orders_entreprise ADD FOREIGN KEY(order_id) REFERENCES boutique.orders (id) ON DELETE CASCADE;
ALTER TABLE boutique.orders_entreprise ADD FOREIGN KEY(id_entreprise) REFERENCES boutique.entreprise (id) ON DELETE RESTRICT;
ALTER TABLE boutique.payments ADD FOREIGN KEY(order_id) REFERENCES boutique.orders (id) ON DELETE RESTRICT;
ALTER TABLE boutique.products ADD FOREIGN KEY(id_categorie) REFERENCES boutique.categories (id) ON DELETE SET NULL;
ALTER TABLE boutique.products ADD FOREIGN KEY(id_entreprise) REFERENCES boutique.entreprise (id) ON DELETE RESTRICT;
ALTER TABLE boutique.cart_items ADD FOREIGN KEY(id_product) REFERENCES boutique.products (id) ON DELETE RESTRICT;
ALTER TABLE boutique.cart_items ADD FOREIGN KEY(id_entreprise) REFERENCES public.entreprise (id) ON DELETE RESTRICT;
ALTER TABLE boutique.cart_items ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE boutique.entreprise_wallet_ledger ADD FOREIGN KEY(id_order_entreprise) REFERENCES boutique.orders_entreprise (id) ON DELETE RESTRICT;
ALTER TABLE boutique.entreprise_wallet_ledger ADD FOREIGN KEY(id_withdrawal) REFERENCES boutique.entreprise_withdrawals (id) ON DELETE RESTRICT;
ALTER TABLE boutique.entreprise_wallet_ledger ADD FOREIGN KEY(id_entreprise) REFERENCES boutique.entreprise (id) ON DELETE RESTRICT;
ALTER TABLE boutique.favorites ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE boutique.favorites ADD FOREIGN KEY(id_product) REFERENCES boutique.products (id) ON DELETE RESTRICT;
ALTER TABLE boutique.favorites ADD FOREIGN KEY(id_entreprise) REFERENCES boutique.entreprise (id) ON DELETE RESTRICT;
ALTER TABLE boutique.order_items ADD FOREIGN KEY(order_id) REFERENCES boutique.orders (id) ON DELETE RESTRICT;
ALTER TABLE boutique.order_items ADD FOREIGN KEY(product_id) REFERENCES boutique.products (id) ON DELETE RESTRICT;
ALTER TABLE boutique.order_items ADD FOREIGN KEY(id_entreprise) REFERENCES boutique.entreprise (id) ON DELETE RESTRICT;
ALTER TABLE boutique.photo ADD FOREIGN KEY(id_product) REFERENCES boutique.products (id) ON DELETE RESTRICT;
ALTER TABLE boutique.photo ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE boutique.photo ADD FOREIGN KEY(id_entreprise) REFERENCES boutique.entreprise (id) ON DELETE RESTRICT;
ALTER TABLE boutique.reviews ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE boutique.reviews ADD FOREIGN KEY(id_entreprise) REFERENCES boutique.entreprise (id) ON DELETE SET NULL;
ALTER TABLE boutique.reviews ADD FOREIGN KEY(id_product) REFERENCES boutique.products (id) ON DELETE CASCADE;

ALTER TABLE messagerie.groupe_members ADD FOREIGN KEY(id_groupe) REFERENCES messagerie.groupe (id) ON DELETE CASCADE;
ALTER TABLE messagerie.message ADD FOREIGN KEY(id_room) REFERENCES messagerie.room (id) ON DELETE RESTRICT;
ALTER TABLE messagerie.message ADD FOREIGN KEY(id_groupe) REFERENCES messagerie.groupe (id) ON DELETE SET NULL;
ALTER TABLE messagerie.notification ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE messagerie.notification ADD FOREIGN KEY(id_groupe) REFERENCES messagerie.groupe (id) ON DELETE SET NULL;

ALTER TABLE notification.notification ADD FOREIGN KEY(id_reponsecommentaire) REFERENCES public.reponsecommentaire (id) ON DELETE SET NULL;
ALTER TABLE notification.notification ADD FOREIGN KEY(id_publication) REFERENCES public.publication (id) ON DELETE SET NULL;
ALTER TABLE notification.notification ADD FOREIGN KEY(id_historique_connexion) REFERENCES public.historique_connexion (id) ON DELETE SET NULL;
ALTER TABLE notification.notification ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE notification.notification ADD FOREIGN KEY(id_message) REFERENCES messagerie.message (id) ON DELETE SET NULL;
ALTER TABLE notification.notification ADD FOREIGN KEY(id_product) REFERENCES boutique.products (id) ON DELETE SET NULL;
ALTER TABLE notification.notification ADD FOREIGN KEY(id_mention) REFERENCES public.mention (id) ON DELETE SET NULL;
ALTER TABLE notification.notification ADD FOREIGN KEY(id_groupe) REFERENCES messagerie.groupe (id) ON DELETE SET NULL;
ALTER TABLE notification.notification ADD FOREIGN KEY(id_commentaire) REFERENCES public.commentaire (id) ON DELETE SET NULL;
ALTER TABLE notification.notification ADD FOREIGN KEY(id_suivi_utilisateur) REFERENCES public.suivi_utilisateur (id) ON DELETE SET NULL;
ALTER TABLE notification.notification ADD FOREIGN KEY(id_evenement) REFERENCES public.evenement (id) ON DELETE SET NULL;
ALTER TABLE notification.notification ADD FOREIGN KEY(id_reaction) REFERENCES public.reaction (id) ON DELETE SET NULL;

ALTER TABLE restaurant.livreur_localisation ADD FOREIGN KEY(livreur_id) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE restaurant.menus ADD FOREIGN KEY(category_id) REFERENCES restaurant.categories (id) ON DELETE RESTRICT;
ALTER TABLE restaurant.orders ADD FOREIGN KEY(assigned_livreur_id) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE restaurant.orders ADD FOREIGN KEY(user_id) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE restaurant.orders ADD FOREIGN KEY(admin_id_prepa) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE restaurant.password_reset_tokens ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE restaurant.facture ADD FOREIGN KEY(id_order) REFERENCES restaurant.orders (id) ON DELETE RESTRICT;
ALTER TABLE restaurant.facture ADD FOREIGN KEY(id_utilisateur) REFERENCES public.utilisateur (id) ON DELETE RESTRICT;
ALTER TABLE restaurant.gifts ADD FOREIGN KEY(user_id) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE restaurant.gifts ADD FOREIGN KEY(menu_id) REFERENCES restaurant.menus (id) ON DELETE SET NULL;
ALTER TABLE restaurant.gifts ADD FOREIGN KEY(given_by_admin_id) REFERENCES public.utilisateur (id) ON DELETE SET NULL;
ALTER TABLE restaurant.order_history ADD FOREIGN KEY(order_id) REFERENCES restaurant.orders (id) ON DELETE CASCADE;
ALTER TABLE restaurant.order_items ADD FOREIGN KEY(order_id) REFERENCES restaurant.orders (id) ON DELETE CASCADE;
ALTER TABLE restaurant.order_items ADD FOREIGN KEY(menu_id) REFERENCES restaurant.menus (id) ON DELETE CASCADE;
ALTER TABLE restaurant.payments ADD FOREIGN KEY(order_id) REFERENCES restaurant.orders (id) ON DELETE CASCADE;
ALTER TABLE restaurant.notifications ADD FOREIGN KEY(user_id) REFERENCES public.utilisateur (id) ON DELETE CASCADE;
ALTER TABLE restaurant.notifications ADD FOREIGN KEY(gift_id) REFERENCES restaurant.gifts (id) ON DELETE SET NULL;
ALTER TABLE restaurant.notifications ADD FOREIGN KEY(order_id) REFERENCES restaurant.orders (id) ON DELETE SET NULL;
ALTER TABLE restaurant.notifications ADD FOREIGN KEY(menu_id) REFERENCES restaurant.menus (id) ON DELETE SET NULL;
