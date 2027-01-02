ALTER TABLE public.reviews
  ADD COLUMN discovery_source text
    CHECK (
      discovery_source IS NULL
      OR discovery_source IN (
        'Facebook (Meta)',
        'Instagram',
        'Google',
        'Through a friend'
      )
    );
