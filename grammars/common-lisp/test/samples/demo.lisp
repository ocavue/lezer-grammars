(defpackage :trail
  (:use :cl)
  (:export :route-length))

(in-package :trail)

(defstruct point x y)

(defun distance (a b)
  "Return the distance between two points."
  (let ((dx (- (point-x a) (point-x b)))
        (dy (- (point-y a) (point-y b))))
    (sqrt (+ (* dx dx) (* dy dy)))))

(defun route-length (points &key closed)
  (loop for (a b) on points
        while b
        sum (distance a b) into total
        finally (return
                  (if (and closed points)
                      (+ total (distance (first points)
                                         (car (last points))))
                      total))))

(let ((route (list (make-point :x 0 :y 0)
                   (make-point :x 3 :y 4))))
  (format t "Round trip: ~A~%" (route-length route :closed t)))
