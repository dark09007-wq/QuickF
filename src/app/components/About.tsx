import { Target, Eye, Award, Users, TrendingUp, Heart } from "lucide-react";

export function About() {
  const values = [
    {
      icon: <Target className="w-8 h-8" />,
      title: "Excellence",
      description: "We only work with the best IT professionals who deliver exceptional results.",
    },
    {
      icon: <Heart className="w-8 h-8" />,
      title: "Client-Focused",
      description: "Your success is our priority. We're dedicated to understanding and meeting your needs.",
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: "Innovation",
      description: "We stay ahead of technology trends to provide cutting-edge solutions.",
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Collaboration",
      description: "We believe in building strong partnerships between clients and freelancers.",
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">About QuickFix IT</h1>
            <p className="text-xl text-indigo-100">
              We're on a mission to connect businesses with exceptional IT talent, 
              making technology solutions accessible, affordable, and reliable.
            </p>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Our Story
              </h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  QuickFix IT is a fresh startup founded in 2026 with a clear vision: to bridge the gap 
                  between businesses needing IT expertise and talented freelance professionals 
                  looking for meaningful work.
                </p>
                <p>
                  We recognized that many businesses in the Philippines struggle to find reliable IT support 
                  without the overhead of full-time employees, while skilled IT professionals 
                  seek flexible work opportunities that match their expertise.
                </p>
                <p>
                  As we're just starting our journey, we're building a carefully curated network of 
                  vetted IT professionals who are passionate about delivering quality work. Our goal 
                  is to create a trusted platform where businesses can find the right IT talent for 
                  their needs, whether it's a quick fix or a long-term project.
                </p>
              </div>
            </div>
            <div className="space-y-8">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <Eye className="w-8 h-8 text-indigo-600" />
                </div>
                <div className="flex-1 pt-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-3">Our Vision</h3>
                  <p className="text-gray-600 leading-relaxed">
                    To be the most trusted platform connecting businesses with IT talent globally.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <Target className="w-8 h-8 text-indigo-600" />
                </div>
                <div className="flex-1 pt-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-3">Our Mission</h3>
                  <p className="text-gray-600 leading-relaxed">
                    To make professional IT services accessible to businesses of all sizes 
                    through a flexible, reliable freelance model.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <Award className="w-8 h-8 text-indigo-600" />
                </div>
                <div className="flex-1 pt-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-3">Our Commitment</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Quality, transparency, and exceptional service in every project we facilitate.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Values
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-xl shadow-md text-center"
              >
                <div className="text-indigo-600 flex justify-center mb-4">
                  {value.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {value.title}
                </h3>
                <p className="text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>


    </div>
  );
}