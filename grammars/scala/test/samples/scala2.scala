package com.example
package service

import scala.collection.mutable.{Map => MutableMap, _}
import scala.concurrent.Future

abstract class Repository[A <: AnyRef : Ordering, +B](implicit ec: ExecutionContext)
    extends Base with Serializable {
  self: Logging =>

  private[service] val cache = MutableMap.empty[String, A]
  protected[this] lazy val size: Int = cache.size
  @volatile private var count = 0

  def find(id: String): Option[A] = cache.get(id)

  override def toString = "Repository(" + count + ")"

  def update(id: String)(f: A => A): Unit = {
    cache.get(id) match {
      case Some(a) => cache(id) = f(a)
      case None    => ()
    }
  }

  def all: Future[List[A]] = Future {
    cache.values.toList
  }

  def main(args: Array[String]) {
    if (args.isEmpty) println("empty")
    else if (args.length == 1) {
      println(args(0))
    } else {
      args foreach println
    }
    while (count < 10) count += 1
    for (i <- 1 to 10; j <- 1 until i if i % j == 0) yield i * j
    for {
      a <- Option(1)
      b = a + 1
    } yield a + b
    val sym = 'symbol
    val xs = 1 :: 2 :: Nil
    xs.map { x =>
      x * 2
    }
    try {
      risky()
    } catch {
      case e: IllegalStateException => throw new RuntimeException(e)
      case _: Throwable             =>
    } finally {
      cleanup()
    }
  }
}

object Repository extends App {
  implicit def toOps[A](a: A): Ops[A] = new Ops(a)
  type Id = String
  val anon = new Runnable { def run(): Unit = () }
}

object Blocks {
  val a = 1

  {
    println(a)
  }
  def act = Action { implicit request: Request[AnyContent] => Ok }
}
