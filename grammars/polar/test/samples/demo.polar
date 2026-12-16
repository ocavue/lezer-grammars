# Editors manage articles in their publication.
actor User {}

resource Publication {
  roles = ["editor"];
}

resource Article {
  permissions = ["read", "edit"];
  roles = ["author"];
  relations = { publication: Publication };

  "read" if "author";
  "edit" if "editor" on "publication";
}

has_relation(pub: Publication, "publication", article: Article) if
  article.publication = pub;

allow(user: User, action, article: Article) if
  has_permission(user, action, article);

allow(_, "read", article: Article) if article.published;
