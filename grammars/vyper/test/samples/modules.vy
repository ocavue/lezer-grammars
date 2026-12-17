from .lib import auth as access
import vault
uses: access
initializes: vault[auth := access]
exports: (vault.deposit, vault.withdraw)
