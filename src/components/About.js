const About = () => {
  return (
    <main className="py-4">
      <section className="p-4 p-md-5 mb-4 bg-light rounded-3">
        <div className="col-lg-9">
          <h1 className="display-5 fw-bold">About iNotebook</h1>
          <p className="fs-5 mb-0">
            iNotebook is a simple, secure place to keep your notes organized.
            Create an account to save notes with a title, description, and tag,
            then come back to manage them whenever you need.
          </p>
        </div>
      </section>

      <section className="mb-4" aria-labelledby="about-features">
        <h2 id="about-features" className="h3">Your notes, your way</h2>
        <div className="row g-3">
          <div className="col-md-4">
            <div className="h-100 p-3 border rounded">
              <h3 className="h5">Create and organize</h3>
              <p className="mb-0">
                Add notes with titles, descriptions, and tags to keep your
                thoughts easy to find.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="h-100 p-3 border rounded">
              <h3 className="h5">Make changes anytime</h3>
              <p className="mb-0">
                Update a note when your plans change, or remove notes you no
                longer need.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="h-100 p-3 border rounded">
              <h3 className="h5">Private to your account</h3>
              <p className="mb-0">
                Sign in to manage your notes; the app associates each note with
                its owner.
              </p>
            </div>
          </div>
        </div>
      </section>

      <p className="text-muted">
        iNotebook is built with React, Node.js, Express, and MongoDB.
      </p>
    </main>
  )
}

export default About
