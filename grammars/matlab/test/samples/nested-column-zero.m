function outer(x)
y = inner(x);
disp(y)

function z = inner(v)
if v > 0
  z = v * 2;
else
  z = 0;
end
end

end

function sibling
disp('after outer')
end
