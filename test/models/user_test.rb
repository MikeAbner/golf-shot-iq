require "test_helper"

class UserTest < ActiveSupport::TestCase
  test "is valid with a normalized email and strong password" do
    user = User.new(
      email: "  NEWUSER@Example.com ",
      password: "Password123",
      password_confirmation: "Password123"
    )

    assert user.valid?
    assert_equal "newuser@example.com", user.email
    assert user.external_id.present?
    assert user.password_digest.present?
  end

  test "rejects invalid email format" do
    user = User.new(
      email: "not-an-email",
      password: "Password123",
      password_confirmation: "Password123"
    )

    assert_not user.valid?
    assert_includes user.errors[:email], "is invalid"
  end

  test "rejects short passwords" do
    user = User.new(
      email: "short@example.com",
      password: "short",
      password_confirmation: "short"
    )

    assert_not user.valid?
    assert_includes user.errors[:password], "must be at least 8 characters"
  end

  test "rejects mismatched password confirmation" do
    user = User.new(
      email: "mismatch@example.com",
      password: "Password123",
      password_confirmation: "Password124"
    )

    assert_not user.valid?
    assert_includes user.errors[:password_confirmation], "does not match password"
  end

  test "authenticates with the correct password" do
    user = users(:existing_user)

    assert_equal user, user.authenticate("Password123")
    assert_equal false, user.authenticate("WrongPassword123")
  end

  test "rejects invalid default tee type" do
    user = User.new(
      email: "default-tee@example.com",
      default_tee_type: "junior",
      password: "Password123",
      password_confirmation: "Password123"
    )

    assert_not user.valid?
    assert_includes user.errors[:default_tee_type], "is not included in the list"
  end
end
