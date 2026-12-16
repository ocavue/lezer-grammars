module Scores (Score(..), winners, main) where

import Data.List (sortBy)
import Data.Ord (comparing)

data Score = Score
  { player :: String
  , points :: Int
  } deriving (Eq, Show)

winners :: [Score] -> [String]
winners scores =
  case sortBy (flip (comparing points)) scores of
    [] -> []
    best : rest ->
      let tied = takeWhile (matches best) rest
      in map player (best : tied)
  where
    matches a b = points a == points b

main :: IO ()
main = do
  name <- getLine
  let scores = [Score name 9, Score "Mia" 9]
  mapM_ putStrLn (winners scores)
