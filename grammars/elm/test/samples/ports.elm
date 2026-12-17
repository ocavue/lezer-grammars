port module Bridge exposing (..)

import Json.Decode as D exposing (Value)

port send : Value -> Cmd msg

port receive : (Value -> msg) -> Sub msg
