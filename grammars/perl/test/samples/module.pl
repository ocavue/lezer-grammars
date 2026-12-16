package Example::Cache;
our $VERSION = 0.01;
sub new { bless { size => 0x10 }, shift }
sub size {
    my ($self) = @_;
    return $self->{size} // 0;
}
1;
