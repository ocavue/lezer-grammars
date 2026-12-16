%% Fit a damped oscillator to noisy samples
% Generates data, fits a model, and plots the residuals.

function result = fitOscillator(t, y, opts)
  arguments
    t (1,:) double
    y (1,:) double {mustBeReal}
    opts.Guess (1,3) double = [1 0.5 2]
    opts.Verbose (1,1) logical = false
  end

  model = @(p, t) p(1) .* exp(-p(2) .* t) .* cos(p(3) .* t);
  cost = @(p) sum((model(p, t) - y).^2);
  best = fminsearch(cost, opts.Guess);

  residuals = y - model(best, t);
  result = struct('params', best, 'rms', sqrt(mean(residuals.^2)));

  if opts.Verbose
    fprintf("Fitted %d samples, rms = %.3g\n", numel(t), result.rms);
  elseif any(isnan(best))
    warning('fit:nan', 'The fit did not converge.');
  end

  for k = 1:numel(best)
    names = {'amplitude', 'damping', 'frequency'};
    disp([names{k} ': ' num2str(best(k))])
  end
end

%% Plot
function plotResiduals(t, residuals)
  figure;
  hold on
  stem(t, residuals', 'filled');
  xlim([t(1) t(end)]);
  grid on
end
