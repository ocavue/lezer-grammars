module Library (Book, Status(..), borrow, label) where

import Prelude

data Status = Available | OnLoan String

type Book =
  { title :: String
  , status :: Status
  }

borrow :: String -> Book -> Book
borrow reader book = case book.status of
  Available -> book { status = OnLoan reader }
  OnLoan _ -> book

label :: Book -> String
label book = book.title <> suffix
  where
  suffix = case book.status of
    Available -> " (available)"
    OnLoan reader -> " on loan to " <> reader
