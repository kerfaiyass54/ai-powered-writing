package com.aiwriting.users;
import java.util.List;
import java.util.Locale;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import static com.aiwriting.users.UserDtos.UserResponse;
@Service @Transactional
public class UserService {
 private final UserRepository users; private final PasswordEncoder encoder;
 public UserService(UserRepository users,PasswordEncoder encoder){this.users=users;this.encoder=encoder;}
 @CacheEvict(value="users", allEntries=true)
 public User register(String name,String email,String password){String normalized=normalize(email);if(users.existsByEmail(normalized))throw new ResponseStatusException(HttpStatus.CONFLICT,"Email is already registered");return users.save(new User(name.trim(),normalized,encoder.encode(password),UserRole.USER));}
 @Transactional(readOnly=true) public User authenticate(String email,String password){User u=users.findByEmail(normalize(email)).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password"));if(!encoder.matches(password,u.getPasswordHashed()))throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password");return u;}
 @Transactional(readOnly=true) public User get(Long id){return users.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"User not found"));}
 @Transactional(readOnly=true) public List<User> list(){return users.findAll(PageRequest.of(0,100)).getContent();}
 @Transactional(readOnly=true) @Cacheable(value="users", key="'id:' + #id") public UserResponse getCachedResponse(Long id){return UserResponse.from(get(id));}
 @Transactional(readOnly=true) @Cacheable(value="users", key="'list'") public List<UserResponse> listCachedResponses(){return list().stream().map(UserResponse::from).toList();}
 @CacheEvict(value="users", allEntries=true)
 public User update(Long id,String name,String email){User u=get(id);String normalized=normalize(email);if(users.existsByEmailAndIdNot(normalized,id))throw new ResponseStatusException(HttpStatus.CONFLICT,"Email is already registered");u.updateProfile(name.trim(),normalized);return users.save(u);}
 @CacheEvict(value="users", allEntries=true)
 public void changePassword(Long id,String current,String next){User u=get(id);if(!encoder.matches(current,u.getPasswordHashed()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Current password is incorrect");u.changePassword(encoder.encode(next));}
 @CacheEvict(value="users", allEntries=true)
 public void delete(Long id){users.delete(get(id));}
 @CacheEvict(value="users", allEntries=true)
 public User createAdminIfConfigured(String name,String email,String password){String normalized=normalize(email);return users.findByEmail(normalized).orElseGet(()->users.save(new User(name.trim(),normalized,encoder.encode(password),UserRole.ADMIN)));}
 private String normalize(String email){return email.trim().toLowerCase(Locale.ROOT);}
}
