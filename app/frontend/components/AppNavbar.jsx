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
            <div className="dropdown relative z-[220]">
              <button tabIndex={0} className="btn btn-ghost rounded-none lg:hidden" aria-label="Open menu">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" />
                </svg>
              </button>
              <ul tabIndex={0} className="menu menu-sm dropdown-content z-[230] mt-3 w-56 rounded-none bg-base-100 p-2 shadow">
                {signedIn ? (
                  <li>
                    <details>
                      <summary>Menu</summary>
                      <ul className="p-2">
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
                    </details>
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
            <a href="/" className="btn btn-ghost rounded-none text-xl">
              Goft Shot IQ
            </a>
          </div>

          <div className="navbar-end relative z-[220] hidden lg:flex">
            <ul className="menu menu-horizontal px-1">
              {signedIn ? (
                <li className="relative z-[230]">
                  <details>
                    <summary>Menu</summary>
                    <ul className="z-[240] w-44 rounded-none bg-base-100 p-2 shadow">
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
                  </details>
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
        </nav>
      </div>
    </header>
  )
}
