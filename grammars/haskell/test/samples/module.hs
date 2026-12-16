module Example (module Data.Maybe, sample) where {
  import Data.Maybe hiding (mapMaybe);
  import qualified Data.Map as M;
  sample = if M.null M.empty then Nothing else Just 1;
}
