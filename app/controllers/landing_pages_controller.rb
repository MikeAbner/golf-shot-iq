class LandingPagesController < ApplicationController
  layout "landing"

  def index
    @features = [
      { title: "Feature One", description: "Generic feature description." },
      { title: "Feature Two", description: "Generic feature description." },
      { title: "Feature Three", description: "Generic feature description." }
    ]
  end
end
