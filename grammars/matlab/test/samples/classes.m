classdef (Sealed) Account < handle & matlab.mixin.Copyable
  properties (Access = private)
    Balance (1,1) double {mustBeNonnegative} = 0
    Owner string
    History = {}
  end

  properties (Constant)
    Rate = 0.05;
  end

  properties (SetAccess = ?Bank, GetAccess = {?Bank, ?Auditor})
    Id
  end

  events
    Deposited
    Withdrawn
  end

  methods
    function obj = Account(owner)
      obj.Owner = owner;
    end

    function deposit(obj, amount)
      obj.Balance = obj.Balance + amount;
      notify(obj, 'Deposited');
    end

    function value = get.Balance(obj)
      value = obj.Balance;
    end

    function disp(obj)
      disp@handle(obj)
      fprintf('%s\n', class(obj));
    end
  end

  methods (Static, Access = public)
    function a = empty()
      a = Account("nobody");
      mc = ?Account;
      names = {mc.PropertyList.Name};
    end
  end
end
