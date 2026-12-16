type active(user: User);
active(user: User{enabled: true}) if user.profile matches {locked: false};
first([head, *tail], head, tail);
visible?(_: Account{profile: Profile{public: true}, name}, name);
limit(x: -1);
offset(x) if x matches +2.5;
