#!/usr/bin/perl
# EW Tutorial - minimal static file server, used by start.sh when Python 3 is missing.
# Core Perl modules only. Usage: perl server.pl <root> <port>
use strict;
use warnings;
use IO::Socket::INET;
use File::Spec;
use Cwd qw(abs_path);

my ($root, $port) = @ARGV;
$root = abs_path($root);
my %types = (
  html => 'text/html; charset=utf-8', js => 'text/javascript; charset=utf-8', css => 'text/css; charset=utf-8',
  json => 'application/json; charset=utf-8', txt => 'text/plain; charset=utf-8', map => 'application/json; charset=utf-8',
  svg => 'image/svg+xml', png => 'image/png', jpg => 'image/jpeg', ico => 'image/x-icon',
  woff => 'font/woff', woff2 => 'font/woff2', ttf => 'font/ttf',
);

my $server = IO::Socket::INET->new(LocalAddr => '127.0.0.1', LocalPort => $port, Proto => 'tcp', Listen => 20, ReuseAddr => 1)
  or die "Cannot listen on port $port: $!\n";

sub resolve {
  my ($path) = @_;
  $path =~ s/%([0-9A-Fa-f]{2})/chr(hex($1))/ge;
  return undef if $path =~ /\.\./;
  my $full = $root . $path;
  return $full if -f $full;
  for my $c ("$full/index.html", "$full.html", "$full" . "index.html") { return $c if -f $c; }
  return undef;
}

while (my $c = $server->accept) {
  my $line = <$c>;
  next unless defined $line;
  while (my $h = <$c>) { last if $h =~ /^\r?\n$/; }
  my ($method, $target) = split /\s+/, $line;
  $target //= '/';
  (my $path = $target) =~ s/[?#].*//;
  my $file = resolve($path);
  my $status = '200 OK';
  if (!$file) { $status = '404 Not Found'; $file = "$root/404.html"; }
  my ($ext) = $file =~ /\.([^.\/]+)$/;
  my $type = $types{lc($ext // '')} // 'application/octet-stream';
  my $body = '';
  if (open my $fh, '<:raw', $file) { local $/; $body = <$fh>; close $fh; }
  print $c "HTTP/1.1 $status\r\nContent-Type: $type\r\nContent-Length: " . length($body) .
    "\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n";
  print $c $body unless ($method // '') eq 'HEAD';
  close $c;
}
