import { Link } from "@inertiajs/react"

export default function AppNavbar({ signedIn = false }) {
  const csrfToken =
    typeof document !== "undefined"
      ? document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || ""
      : ""

  return (
    <header className="relative z-[200] w-full bg-base-100 shadow-sm">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <nav className="navbar relative z-[210] rounded-none" aria-label="Primary">
          <div className="navbar-start">
            <a href="/" className="btn btn-ghost rounded-none text-xl">
              Golf Shot IQ
            </a>
          </div>

          <div className="navbar-center hidden lg:flex">
            <ul className="menu menu-horizontal px-1">
              {signedIn ? (
                <li>
                  <Link href="/app">Dashboard</Link>
                </li>
              ) : (
                <>
                  <li>
                    <Link href="/sign-up">Sign Up</Link>
                  </li>
                  <li>
                    <Link href="/sign-in">Sign In</Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="navbar-end relative z-[220]">
            {signedIn ? (
              <div className="dropdown dropdown-end">
                <button tabIndex={0} className="btn btn-ghost rounded-none" aria-label="Open menu">
                  Menu
                </button>
                <ul tabIndex={0} className="menu menu-sm dropdown-content z-[240] mt-3 w-44 rounded-none bg-base-100 p-2 shadow">
                  <li className="lg:hidden">
                    <Link href="/app">Dashboard</Link>
                  </li>
                  <li>
                    <Link href="/app">Account</Link>
                  </li>
                  <li>
                    <form action="/sign-out" method="post">
                      <input type="hidden" name="_method" value="delete" />
                      <input type="hidden" name="authenticity_token" value={csrfToken} />
                      <button type="submit" className="w-full text-left">
                        Sign Out
                      </button>
                    </form>
                  </li>
                </ul>
              </div>
            ) : null}
          </div>
        </nav>
      </div>
    </header>
  )
}
